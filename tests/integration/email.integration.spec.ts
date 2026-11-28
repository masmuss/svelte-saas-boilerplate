import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { emailMessage } from '#lib/server/db/email.schema.ts';
import { sendEmail } from '#lib/server/email/index.ts';
import { MAX_EMAIL_ATTEMPTS, processEmailOutbox } from '#lib/server/email/outbox.ts';
import type { EmailProvider } from '#lib/server/email/provider.ts';

describe('email outbox', () => {
	beforeEach(async () => {
		await db.execute(sql`TRUNCATE TABLE ${emailMessage}`);
	});

	async function queueMessage() {
		return sendEmail({
			to: 'recipient@example.com',
			template: 'notification',
			payload: { title: 'Hello', body: 'Test message' }
		});
	}

	it('queues email without delivering it immediately', async () => {
		const id = await sendEmail({
			to: 'recipient@example.com',
			template: 'notification',
			payload: { title: 'Hello', body: 'Test message' }
		});
		const [row] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));

		expect(row).toMatchObject({ id, status: 'queued', attempts: 0, sentAt: null });
	});

	it('delivers a queued message and records the provider result', async () => {
		const id = await queueMessage();
		const provider: EmailProvider = {
			name: 'test',
			send: vi.fn().mockResolvedValue({ id: 'provider-message-1' })
		};

		const result = await processEmailOutbox({
			database: db,
			provider,
			workerId: 'worker-1',
			limit: 10
		});
		const [row] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));

		expect(result).toEqual({ claimed: 1, sent: 1, failed: 0, dead: 0 });
		expect(row).toMatchObject({
			status: 'sent',
			provider: 'test',
			providerId: 'provider-message-1',
			attempts: 1,
			lockedAt: null,
			lockedBy: null
		});
	});

	it('retries a failed message after its backoff window', async () => {
		const id = await queueMessage();
		const provider: EmailProvider = {
			name: 'test',
			send: vi
				.fn()
				.mockRejectedValueOnce(new Error('Temporary failure'))
				.mockResolvedValueOnce({ id: 'provider-message-2' })
		};
		const input = { database: db, provider, workerId: 'worker-1', limit: 10 };

		const first = await processEmailOutbox(input);
		const [failed] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));
		await db
			.update(emailMessage)
			.set({ nextAttemptAt: new Date(Date.now() - 1_000) })
			.where(eq(emailMessage.id, id));
		const second = await processEmailOutbox(input);
		const [sent] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));

		expect(first).toEqual({ claimed: 1, sent: 0, failed: 1, dead: 0 });
		expect(failed).toMatchObject({ status: 'failed', attempts: 1, error: 'Temporary failure' });
		expect(failed?.nextAttemptAt?.getTime()).toBeGreaterThan(Date.now());
		expect(second).toEqual({ claimed: 1, sent: 1, failed: 0, dead: 0 });
		expect(sent).toMatchObject({ status: 'sent', attempts: 2, error: null });
	});

	it('moves a message to dead-letter after the attempt limit', async () => {
		const id = await queueMessage();
		await db
			.update(emailMessage)
			.set({ attempts: MAX_EMAIL_ATTEMPTS - 1 })
			.where(eq(emailMessage.id, id));
		const provider: EmailProvider = {
			name: 'test',
			send: vi.fn().mockRejectedValue(new Error('Permanent failure'))
		};

		const result = await processEmailOutbox({
			database: db,
			provider,
			workerId: 'worker-1',
			limit: 10
		});
		const [row] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));

		expect(result).toEqual({ claimed: 1, sent: 0, failed: 0, dead: 1 });
		expect(row).toMatchObject({
			status: 'dead',
			attempts: MAX_EMAIL_ATTEMPTS,
			error: 'Permanent failure',
			deadAt: expect.any(Date)
		});
	});

	it('reclaims a processing message after the worker lease expires', async () => {
		const id = await queueMessage();
		await db
			.update(emailMessage)
			.set({
				status: 'processing',
				lockedAt: new Date(Date.now() - 60_000),
				lockedBy: 'worker-old'
			})
			.where(eq(emailMessage.id, id));
		const provider: EmailProvider = {
			name: 'test',
			send: vi.fn().mockResolvedValue({ id: 'provider-message-3' })
		};

		const result = await processEmailOutbox({
			database: db,
			provider,
			workerId: 'worker-new',
			limit: 10
		});
		const [row] = await db.select().from(emailMessage).where(eq(emailMessage.id, id));

		expect(result).toEqual({ claimed: 1, sent: 1, failed: 0, dead: 0 });
		expect(row).toMatchObject({ status: 'sent', attempts: 1, lockedBy: null });
	});
});
