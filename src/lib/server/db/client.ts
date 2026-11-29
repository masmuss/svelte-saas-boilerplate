import * as schema from './schema.ts';

export async function createBunDatabase(url: string) {
	const [{ SQL }, { drizzle }] = await Promise.all([import('bun'), import('drizzle-orm/bun-sql')]);
	const client = new SQL(url);
	return { db: drizzle({ client, schema }), close: () => client.close() };
}

/** Node-only fallback for the existing Vitest integration runner. */
export async function createNodeDatabase(url: string) {
	const [{ default: postgres }, { drizzle }] = await Promise.all([
		import('postgres'),
		import('drizzle-orm/postgres-js')
	]);
	const client = postgres(url);
	return { db: drizzle(client, { schema }), close: () => client.end() };
}
