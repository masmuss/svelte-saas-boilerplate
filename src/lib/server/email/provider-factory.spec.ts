import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEmailProvider } from './provider-factory.ts';

describe('email provider configuration', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('uses the console provider outside production', () => {
		vi.stubEnv('NODE_ENV', 'test');
		vi.stubEnv('EMAIL_PROVIDER', 'console');

		expect(getEmailProvider().name).toBe('console');
	});

	it('creates the Resend provider when credentials are complete', () => {
		vi.stubEnv('NODE_ENV', 'production');
		vi.stubEnv('EMAIL_PROVIDER', 'resend');
		vi.stubEnv('RESEND_API_KEY', 'test-key');
		vi.stubEnv('EMAIL_FROM', 'App <noreply@example.com>');

		expect(getEmailProvider().name).toBe('resend');
	});

	it('rejects incomplete provider configuration in production', () => {
		vi.stubEnv('NODE_ENV', 'production');
		vi.stubEnv('EMAIL_PROVIDER', 'resend');
		vi.stubEnv('RESEND_API_KEY', '');
		vi.stubEnv('EMAIL_FROM', '');

		expect(() => getEmailProvider()).toThrow('Email provider configuration is invalid');
	});
});
