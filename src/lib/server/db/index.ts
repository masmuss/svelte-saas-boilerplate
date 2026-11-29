import { DATABASE_URL } from '$app/env/private';
import { createBunDatabase, createNodeDatabase } from './client.ts';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const connection =
	'Bun' in globalThis
		? await createBunDatabase(DATABASE_URL)
		: await createNodeDatabase(DATABASE_URL);

export const db = connection.db;
