import { and, asc, eq, inArray, lt, lte, or, sql } from 'drizzle-orm';
import type { db } from '#lib/server/db/index.ts';
import { emailMessage } from '#lib/server/db/email.schema.ts';
import type { EmailProvider } from './provider.ts';

type Database = typeof db;

export const MAX_EMAIL_ATTEMPTS = 5;
const WORKER_LEASE_MS = 60_000;
const BASE_BACKOFF_MS = 30_000;

export interface ProcessEmailOutboxInput {
	database: Database;
	provider: EmailProvider;
	workerId: string;
	limit?: number;
}

export interface EmailOutboxResult {
	claimed: number;
	sent: number;
	failed: number;
	dead: number;
}

function backoff(attempts: number): Date {
	return new Date(Date.now() + BASE_BACKOFF_MS * 2 ** (attempts - 1));
}

/** Claims and delivers a batch. Messages are processed at least once. */
export async function processEmailOutbox(
	input: ProcessEmailOutboxInput
): Promise<EmailOutboxResult> {
	const limit = input.limit ?? 25;
	if (!Number.isInteger(limit) || limit <= 0) {
		throw new RangeError('Email outbox limit must be a positive integer');
	}

	const now = new Date();
	const messages = await input.database.transaction(async (tx) => {
		const rows = await tx
			.select()
			.from(emailMessage)
			.where(
				or(
					and(
						inArray(emailMessage.status, ['queued', 'failed']),
						lte(emailMessage.nextAttemptAt, sql`now()`)
					),
					and(
						eq(emailMessage.status, 'processing'),
						lt(emailMessage.lockedAt, sql`now() - ${WORKER_LEASE_MS} * interval '1 millisecond'`)
					)
				)
			)
			.orderBy(asc(emailMessage.createdAt))
			.limit(limit)
			.for('update', { skipLocked: true });
		if (rows.length === 0) return [];

		await tx
			.update(emailMessage)
			.set({ status: 'processing', lockedAt: now, lockedBy: input.workerId })
			.where(
				inArray(
					emailMessage.id,
					rows.map((row) => row.id)
				)
			);
		return rows;
	});

	const result: EmailOutboxResult = { claimed: messages.length, sent: 0, failed: 0, dead: 0 };
	for (const message of messages) {
		try {
			const providerResult = await input.provider.send({
				to: message.to,
				subject: message.subject,
				html: message.html,
				text: message.text
			});
			const sentAt = new Date();
			const updated = await input.database
				.update(emailMessage)
				.set({
					status: 'sent',
					provider: input.provider.name,
					providerId: providerResult.id ?? null,
					attempts: message.attempts + 1,
					lastAttemptAt: sentAt,
					sentAt,
					lockedAt: null,
					lockedBy: null,
					error: null
				})
				.where(and(eq(emailMessage.id, message.id), eq(emailMessage.lockedBy, input.workerId)))
				.returning({ id: emailMessage.id });
			if (updated.length > 0) result.sent += 1;
		} catch (error) {
			const attempts = message.attempts + 1;
			const isDead = attempts >= MAX_EMAIL_ATTEMPTS;
			const failedAt = new Date();
			const updated = await input.database
				.update(emailMessage)
				.set({
					status: isDead ? 'dead' : 'failed',
					provider: input.provider.name,
					attempts,
					lastAttemptAt: failedAt,
					nextAttemptAt: backoff(attempts),
					deadAt: isDead ? failedAt : null,
					lockedAt: null,
					lockedBy: null,
					error: error instanceof Error ? error.message : String(error)
				})
				.where(and(eq(emailMessage.id, message.id), eq(emailMessage.lockedBy, input.workerId)))
				.returning({ id: emailMessage.id });
			if (updated.length > 0) {
				if (isDead) result.dead += 1;
				else result.failed += 1;
			}
		}
	}

	return result;
}
