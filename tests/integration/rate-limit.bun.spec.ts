import { describe, expect, test } from 'bun:test';
import { RedisClient } from 'bun';
import { createRedisRateLimitStore } from '#lib/server/security/rate-limit-redis.ts';

describe('Bun Redis rate limiter', () => {
	test('enforces one atomic limit across separate clients', async () => {
		const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6380';
		const firstClient = new RedisClient(url);
		const secondClient = new RedisClient(url);

		try {
			const first = createRedisRateLimitStore(firstClient);
			const second = createRedisRateLimitStore(secondClient);
			const key = `test:${crypto.randomUUID()}`;
			const stores = [first, second];
			const results = await Promise.all(
				Array.from({ length: 12 }, (_, index) =>
					stores[index % stores.length].consume(key, 5, 60_000)
				)
			);
			const blocked = await first.consume(key, 5, 60_000);

			expect(results.filter((result) => result.allowed)).toHaveLength(5);
			expect(blocked.allowed).toBe(false);
			expect(blocked.retryAfter).toBeGreaterThan(0);
			await firstClient.del(`rate-limit:${key}`);
		} finally {
			firstClient.close();
			secondClient.close();
		}
	});
});
