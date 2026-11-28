import { describe, expect, it } from 'vitest';
import { createClient } from 'redis';
import { createRedisRateLimitStore } from '#lib/server/security/rate-limit-redis.ts';

describe('Redis rate limiter', () => {
	it('enforces one atomic limit across separate clients', async () => {
		const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6380';
		const firstClient = createClient({ url });
		const secondClient = createClient({ url });
		await Promise.all([firstClient.connect(), secondClient.connect()]);

		try {
			const first = createRedisRateLimitStore(firstClient);
			const second = createRedisRateLimitStore(secondClient);
			const key = `rate-limit:test:${crypto.randomUUID()}`;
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
			await firstClient.del(key);
		} finally {
			await Promise.all([firstClient.quit(), secondClient.quit()]);
		}
	});
});
