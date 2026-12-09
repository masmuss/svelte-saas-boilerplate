import { createBunDatabase } from '#lib/server/db/client.ts';
import { processEmailOutbox } from '#lib/server/email/outbox.ts';
import { getEmailProvider } from '#lib/server/email/provider-factory.ts';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const { db: database, close } = await createBunDatabase(databaseUrl);
const workerId = `email-${process.pid}-${crypto.randomUUID()}`;
let stopping = false;

function stop() {
	stopping = true;
}

function delay(milliseconds: number) {
	return new Promise((resolve) => {
		setTimeout(resolve, milliseconds);
	});
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);

async function run() {
	// `stopping` is flipped by the signal handlers above, which the linter cannot see.
	// oxlint-disable-next-line no-unmodified-loop-condition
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
	await close();
}

run().catch(async (error) => {
	console.error('[email-worker]', error instanceof Error ? error.message : String(error));
	await close();
	process.exitCode = 1;
});
