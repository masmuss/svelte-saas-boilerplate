import type { RequestEvent } from '@sveltejs/kit';
import { REDIS_URL } from '$app/env/private';
import { createRedisRateLimitStore } from './rate-limit-redis.ts';
import {
	MemoryRateLimitStore,
	type RateLimitResult,
	type RateLimitStore
} from './rate-limit-store.ts';

const memoryStore = new MemoryRateLimitStore();
let redisStore: Promise<RateLimitStore> | undefined;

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
	const store = await getRateLimitStore();
	return store.consume(key, max, windowMs);
}

async function getRateLimitStore(): Promise<RateLimitStore> {
	if (!REDIS_URL) return memoryStore;
	if (!redisStore) {
		redisStore = import('bun').then(({ RedisClient }) => {
			const client = new RedisClient(REDIS_URL);
			// Bun's RedisClient exposes close as `onclose`; it is not an EventTarget.
			// oxlint-disable-next-line unicorn/prefer-add-event-listener
			client.onclose = (error) => {
				if (error) console.error('[rate-limit]', error.message);
			};
			return createRedisRateLimitStore(client);
		});
	}

	try {
		return await redisStore;
	} catch (error) {
		redisStore = undefined;
		throw error;
	}
}
