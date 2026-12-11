import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	// Six specs on a 4-vCPU runner: four workers finish in two waves instead
	// of three. Every test is independent and re-runs its own navigation.
	workers: process.env.CI ? 4 : undefined,
	forbidOnly: Boolean(process.env.CI),
	retries: 0,
	reporter: 'list',
	use: {
		baseURL: 'http://127.0.0.1:5173',
		trace: 'on-first-retry'
	},
	// GitHub's ubuntu runners ship Chrome stable. Using it removes the
	// ~26s Playwright browser download from the e2e critical path.
	projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
	webServer: {
		command: 'bun run dev -- --host 127.0.0.1 --port 5173',
		url: 'http://127.0.0.1:5173',
		reuseExistingServer: !process.env.CI,
		timeout: 30_000
	}
});
