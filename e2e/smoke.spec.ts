import { expect, test } from '@playwright/test';

test('home page renders call to action', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Svelte Boilerplate' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Create account' })).toBeVisible();
});

test('login page exposes password recovery', async ({ page }) => {
	await page.goto('/auth/login');
	await expect(page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Forgot your password?' })).toBeVisible();
});

test('forgot-password page exposes recovery form', async ({ page }) => {
	await page.goto('/auth/forgot-password');
	await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Send reset link' })).toBeVisible();
});

test('protected dashboard redirects to login', async ({ page }) => {
	await page.goto('/dashboard');
	await expect(page).toHaveURL(/\/auth\/login/);
});

test('uses a nonce-based script CSP without unsafe-inline', async ({ request }) => {
	const response = await request.get('/');
	const csp = response.headers()['content-security-policy'] ?? '';

	expect(csp).toContain("script-src 'self'");
	expect(csp).not.toContain("script-src 'self' 'unsafe-inline'");
	expect(csp).toMatch(/'nonce-[^']+'/);
});

test('health endpoint reports ok', async ({ request }) => {
	const response = await request.get('/health');
	expect(response.ok()).toBeTruthy();
	expect(await response.json()).toEqual({ status: 'ok' });
});
