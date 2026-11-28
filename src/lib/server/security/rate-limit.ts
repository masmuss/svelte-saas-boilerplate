import type { RequestEvent } from '@sveltejs/kit';
import { REDIS_URL } from '$app/env/private';
import { createClient } from 'redis';
import { createRedisRateLimitStore } from './rate-limit-redis.ts';
import {
	MemoryRateLimitStore,
	type RateLimitResult,
	type RateLimitStore
} from './rate-limit-store.ts';

const memoryStore = new MemoryRateLimitStore();
let redisStore: RateLimitStore | undefined;

export function rateLimitKey(event: RequestEvent, action: string): string {
	return `${action}:${event.getClientAddress()}`;
}

export async function consumeRateLimit(
	key: string,
	max: number,
	windowMs: number
): Promise<RateLimitResult> {
	if (!Number.isInteger(max) || max <= 0) {
		throw new RangeError('Rate limit max must be a positive integer');
	}
	if (!Number.isInteger(windowMs) || windowMs < 0) {
		throw new RangeError('Rate limit window must be a non-negative integer');
	}
	return getRateLimitStore().consume(key, max, windowMs);
}

function getRateLimitStore(): RateLimitStore {
	const redisUrl = REDIS_URL;
	if (!redisUrl) return memoryStore;
	if (!redisStore) {
		const client = createClient({ url: redisUrl });
		client.on('error', (error) => console.error('[rate-limit]', error.message));
		redisStore = createRedisRateLimitStore(client);
	}
	return redisStore;
}
