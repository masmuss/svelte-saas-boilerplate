import { consoleProvider } from './console.ts';
import { createResendProvider } from './resend.ts';
import type { EmailProvider } from './provider.ts';

export function getEmailProvider(): EmailProvider {
	const provider = process.env.EMAIL_PROVIDER ?? 'console';
	if (provider === 'console') return consoleProvider;

	const apiKey = process.env.RESEND_API_KEY;
	const from = process.env.EMAIL_FROM;
	if (provider === 'resend' && apiKey && from) {
		return createResendProvider(apiKey, from);
	}

	if (process.env.NODE_ENV !== 'production') return consoleProvider;
	throw new Error('Email provider configuration is invalid');
}
