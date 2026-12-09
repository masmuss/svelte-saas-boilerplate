// Test timing + shard planning.
//   bun scripts/ci/test-plan.ts --record <vitest.json>   # update ci/test-times.json
//   bun scripts/ci/test-plan.ts --verify                  # every test file has a recorded time
//   bun scripts/ci/test-plan.ts --shards 2 --index 0       # print one balanced shard
// Shards are balanced by recorded file time (longest first) so CI spends the
// same wall clock per shard instead of splitting by file count.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const TIMES_FILE = path.join(ROOT, 'ci/test-times.json');

function repoPath(file: string): string {
	const absolute = path.isAbsolute(file) ? file : path.join(ROOT, file);
	return path.relative(ROOT, absolute).split(path.sep).join('/');
}

function discoverTests(): string[] {
	const files: string[] = [];
	for (const dir of ['src', 'tests']) {
		for (const entry of new Bun.Glob('**/*.spec.ts').scanSync({ cwd: path.join(ROOT, dir) })) {
			files.push(`${dir}/${entry}`);
		}
	}
	return files.sort((a, b) => (a === b ? 0 : a < b ? -1 : 1));
}

function readTimes(): Record<string, number> {
	if (!existsSync(TIMES_FILE)) return {};
	return JSON.parse(readFileSync(TIMES_FILE, 'utf8'));
}

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
	const index = args.indexOf(name);
	return index === -1 ? undefined : args[index + 1];
};

if (args.includes('--record')) {
	const source = flag('--record') ?? 'vitest.json';
	const report = JSON.parse(readFileSync(source, 'utf8'));
	const times: Record<string, number> = {};
	for (const result of report.testResults ?? []) {
		times[repoPath(result.name)] = Math.round(result.endTime - result.startTime);
	}
	await Bun.write(TIMES_FILE, JSON.stringify(times, null, '\t') + '\n');
	console.log(`recorded ${Object.keys(times).length} file times in ci/test-times.json`);
}

const times = readTimes();
const discovered = discoverTests();

if (args.includes('--verify')) {
	const missing = discovered.filter((file) => !(file in times));
	const stale = Object.keys(times).filter((file) => !discovered.includes(file));
	if (missing.length > 0) console.error(`missing timings:\n${missing.join('\n')}`);
	if (stale.length > 0) console.error(`stale timings:\n${stale.join('\n')}`);
	if (missing.length > 0 || stale.length > 0) process.exit(1);
	console.log(`verified ${discovered.length} test files have recorded timings`);
}

if (args.includes('--shards')) {
	const shards = Number(flag('--shards'));
	const index = Number(flag('--index') ?? '0');
	const bins = Array.from({ length: shards }, () => ({ total: 0, files: [] as string[] }));
	for (const file of discovered.sort((a, b) => (times[b] ?? 0) - (times[a] ?? 0))) {
		const bin = bins.reduce((min, candidate) => (candidate.total < min.total ? candidate : min), {
			total: Number.POSITIVE_INFINITY,
			files: [] as string[]
		});
		bin.files.push(file);
		bin.total += times[file] ?? 0;
	}
	const chosen = bins[index];
	if (!chosen) throw new Error(`shard ${index} does not exist`);
	console.log(`shard ${index + 1}/${shards}: ${chosen.files.length} files, ~${chosen.total}ms`);
	console.log(chosen.files.join('\n'));
}
