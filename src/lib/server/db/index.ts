import { DATABASE_URL } from '$app/env/private';
import { createBunDatabase } from './client.ts';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const { db } = await createBunDatabase(DATABASE_URL);

export { db };
