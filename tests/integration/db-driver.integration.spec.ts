import { describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { createBunDatabase } from '#lib/server/db/client.ts';

describe('Drizzle Bun SQL driver', () => {
	it('executes a query through the Bun SQL client', async () => {
		const url = process.env.DATABASE_URL;
		if (!url) throw new Error('DATABASE_URL is not set');

		const { db, close } = await createBunDatabase(url);
		try {
			const result = await db.execute(sql`select 1 as value`);
			expect(result[0]?.value).toBe(1);
		} finally {
			await close();
		}
	});
});
