// Runs every linter even when an earlier one fails, so one CI job reports all
// findings instead of stopping at the first tool.
const checks = [
	{
		name: 'oxlint',
		cmd: ['./node_modules/.bin/oxlint', 'src', 'tests', 'e2e', 'scripts']
	},
	{
		name: 'eslint (svelte)',
		cmd: ['./node_modules/.bin/eslint', 'src/**/*.svelte']
	}
];

const results = await Promise.all(
	checks.map(async (check) => {
		const proc = Bun.spawn(check.cmd, { stdout: 'pipe', stderr: 'pipe' });
		const [stdout, stderr, exitCode] = await Promise.all([
			new Response(proc.stdout).text(),
			new Response(proc.stderr).text(),
			proc.exited
		]);
		return { ...check, stdout, stderr, exitCode };
	})
);

let failed = false;
for (const result of results) {
	if (result.exitCode === 0) continue;
	failed = true;
	console.error(`\n${result.name} failed (exit ${result.exitCode})`);
	if (result.stdout.trim()) console.error(result.stdout.trimEnd());
	if (result.stderr.trim()) console.error(result.stderr.trimEnd());
}

if (failed) process.exit(1);
console.log(`lint ok: ${checks.map((check) => check.name).join(', ')}`);
