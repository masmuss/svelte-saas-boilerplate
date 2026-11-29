import * as schema from './schema.ts';

export async function createBunDatabase(url: string) {
	const [{ SQL }, { drizzle }] = await Promise.all([import('bun'), import('drizzle-orm/bun-sql')]);
	const client = new SQL(url);
	return { db: drizzle({ client, schema }), close: () => client.close() };
}
