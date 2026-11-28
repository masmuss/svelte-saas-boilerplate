import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '#lib/server/db/schema.ts';
import { processEmailOutbox } from '#lib/server/email/outbox.ts';
import { getEmailProvider } from '#lib/server/email/provider-factory.ts';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const client = postgres(databaseUrl);
const database = drizzle(client, { schema });
const workerId = `email-${process.pid}-${crypto.randomUUID()}`;
let stopping = false;

function stop() {
	stopping = true;
}

function delay(milliseconds: number) {
	return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);

async function run() {
	while (!stopping) {
		try {
			const result = await processEmailOutbox({
				database,
				provider: getEmailProvider(),
				workerId,
				limit: 25
			});
			if (result.claimed > 0) {
				console.info('[email-worker]', JSON.stringify(result));
			} else {
				await delay(5_000);
			}
		} catch (error) {
			console.error('[email-worker]', error instanceof Error ? error.message : String(error));
			await delay(5_000);
		}
	}
	await client.end();
}

run().catch(async (error) => {
	console.error('[email-worker]', error instanceof Error ? error.message : String(error));
	await client.end();
	process.exitCode = 1;
});
