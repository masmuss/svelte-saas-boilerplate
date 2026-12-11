// PR feedback selects only tests the diff can reach. Merge queue and main run
// everything (`--all`). Every heuristic that widens the run is listed in
// FULL_RUN_PATTERNS and printed, so the reason for a full run is never hidden.
import { $ } from 'bun';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const TEST_GLOBS = ['src', 'tests'];

const FULL_RUN_PATTERNS: { pattern: RegExp; reason: string }[] = [
	{ pattern: /^package\.json$/, reason: 'dependency graph can affect every test' },
	{ pattern: /^bun\.lock$/, reason: 'dependency graph can affect every test' },
	{ pattern: /^bunfig\.toml$/, reason: 'test/formatter runtime configuration' },
	{ pattern: /^vite\.config\.ts$/, reason: 'test projects and module resolution' },
	{ pattern: /^tsconfig\.json$/, reason: 'type and module resolution' },
	{ pattern: /^svelte\.config\./, reason: 'SvelteKit compilation' },
	{ pattern: /^\.oxlintrc\.json$/, reason: 'lint policy' },
	{ pattern: /^eslint\.config\.js$/, reason: 'lint policy' },
	{ pattern: /^scripts\/ci\//, reason: 'CI selection and sharding logic' },
	{ pattern: /^\.github\/workflows\//, reason: 'CI definition' },
	{ pattern: /^src\/app\.(d\.ts|html)$/, reason: 'app-wide types and shell' },
	{ pattern: /^src\/hooks\./, reason: 'request pipeline' },
	{ pattern: /^src\/lib\/server\/db\//, reason: 'schema and connection setup' },
	{ pattern: /^drizzle\//, reason: 'migrations' },
	{ pattern: /^tests\/integration\/setup/, reason: 'integration harness' },
	{ pattern: /^compose\.yaml$/, reason: 'integration services' }
];

const E2E_PATTERNS = [
	/^src\/routes\//,
	/^src\/lib\/features\/.*\/components\//,
	/^src\/lib\/components\//,
	/^static\//,
	/^playwright\.config\.ts$/,
	/^e2e\//
];

function walk(dir: string, out: string[] = []): string[] {
	for (const entry of new Bun.Glob('**/*').scanSync({ cwd: path.join(ROOT, dir) })) {
		if (entry.includes('node_modules')) continue;
		out.push(path.posix.join(dir, entry));
	}
	return out;
}

function allTestFiles(): string[] {
	return TEST_GLOBS.flatMap((dir) => walk(dir)).filter((file) => file.endsWith('.spec.ts'));
}

function importsOf(file: string): string[] {
	const source = readFileSync(path.join(ROOT, file), 'utf8');
	const specifiers: string[] = [];
	const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
	for (const match of source.matchAll(pattern)) specifiers.push(match[1]);
	return specifiers;
}

function resolveSpecifier(fromFile: string, specifier: string): string | null {
	let base: string;
	if (specifier.startsWith('#')) base = path.posix.join('src', specifier.slice(2));
	else if (specifier.startsWith('$lib/')) base = path.posix.join('src/lib', specifier.slice(5));
	else if (specifier.startsWith('.'))
		base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
	else return null;

	const candidates = [
		base,
		`${base}.ts`,
		`${base}.js`,
		`${base}.svelte`,
		`${base}/index.ts`,
		`${base}/index.js`
	];
	if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'));
	return candidates.find((candidate) => existsSync(path.join(ROOT, candidate))) ?? null;
}

function reverseGraph(tests: string[]): Map<string, Set<string>> {
	const owners = new Map<string, Set<string>>();
	const visited = new Map<string, string[]>();

	const dependenciesOf = (file: string): string[] => {
		const cached = visited.get(file);
		if (cached) return cached;
		const deps = importsOf(file)
			.map((specifier) => resolveSpecifier(file, specifier))
			.filter((dep): dep is string => dep !== null);
		visited.set(file, deps);
		return deps;
	};

	for (const test of tests) {
		const stack = [...dependenciesOf(test)];
		const seen = new Set<string>();
		while (stack.length > 0) {
			const file = stack.pop();
			if (!file || seen.has(file)) continue;
			seen.add(file);
			if (!owners.has(file)) owners.set(file, new Set());
			owners.get(file)?.add(test);
			stack.push(...dependenciesOf(file));
		}
	}
	return owners;
}

async function changedFiles(base: string): Promise<string[]> {
	const output = await $`git diff --name-only ${base}`.cwd(ROOT).text();
	return output
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);
}

const args = new Set(process.argv.slice(2));
const tests = allTestFiles();

if (args.has('--list-inputs')) {
	console.log('These inputs rerun the full unit suite:');
	for (const { pattern, reason } of FULL_RUN_PATTERNS)
		console.log(`  ${pattern.source} — ${reason}`);
	console.log(`These inputs run e2e: ${E2E_PATTERNS.map((p) => p.source).join(', ')}`);
	process.exit(0);
}

const changed = args.has('--all') ? [] : await changedFiles(process.env.BASE_SHA ?? 'origin/main');
const fullRun =
	args.has('--all') ||
	changed.some((file) => FULL_RUN_PATTERNS.some(({ pattern }) => pattern.test(file)));

const selected = new Set<string>();
if (fullRun) {
	for (const test of tests) selected.add(test);
} else {
	const owners = reverseGraph(tests);
	for (const file of changed) {
		if (file.endsWith('.spec.ts')) selected.add(file);
		for (const owner of owners.get(file) ?? []) selected.add(owner);
	}
	// A changed source file no test imports would silently skip verification.
	// Widen to the full suite instead of pretending the diff is covered.
	const uncovered = changed.filter(
		(file) =>
			file.startsWith('src/') && !/\.(d\.ts|css|svelte|spec\.ts)$/.test(file) && !owners.has(file)
	);
	if (uncovered.length > 0) {
		console.log(`Full suite: ${uncovered.join(', ')} is not imported by any test`);
		for (const test of tests) selected.add(test);
	}
}

const runE2E =
	fullRun || changed.some((file) => E2E_PATTERNS.some((pattern) => pattern.test(file)));
const selection = [...selected].sort(compareCodeUnits);

function compareCodeUnits(a: string, b: string): number {
	if (a === b) return 0;
	return a < b ? -1 : 1;
}

function appendTo(envFile: string, contents: string): void {
	const target = process.env[envFile];
	if (!target) return;
	appendFileSync(target, contents);
}

console.log(
	`suspect-selection: ${selection.length}/${tests.length} unit files, e2e=${runE2E}, full=${fullRun}`
);
appendTo(
	'GITHUB_STEP_SUMMARY',
	`\n### Test selection\n\n- unit files: ${selection.length}/${tests.length}\n- e2e: ${runE2E}\n- full suite: ${fullRun}\n\n`
);
const marker = `EOF_${crypto.randomUUID()}`;
appendTo('GITHUB_OUTPUT', `files<<${marker}\n${selection.join('\n')}\n${marker}\ne2e=${runE2E}\n`);
