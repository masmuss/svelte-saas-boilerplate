import { db } from '#lib/server/db/index.ts';
import { emailMessage } from '#lib/server/db/email.schema.ts';
import type { EmailTemplate } from './provider.ts';
import { getEmailProvider } from './provider-factory.ts';
import { processEmailOutbox as processOutbox } from './outbox.ts';
import { renderTemplate } from './templates/index.ts';

/**
 * Queues an email for asynchronous delivery by the outbox worker.
 * Returns the outbox row id; delivery status is tracked on that row.
 */
export async function sendEmail(input: {
	to: string;
	template: EmailTemplate;
	payload: Record<string, unknown>;
}): Promise<string> {
	const rendered = renderTemplate(input.template, input.payload);

	const [row] = await db
		.insert(emailMessage)
		.values({
			id: crypto.randomUUID(),
			to: input.to,
			subject: rendered.subject,
			template: input.template,
			payload: input.payload,
			html: rendered.html,
			text: rendered.text
		})
		.returning();

	return row.id;
}

export function processEmailOutbox(workerId: string, limit = 25) {
	return processOutbox({ database: db, provider: getEmailProvider(), workerId, limit });
}
