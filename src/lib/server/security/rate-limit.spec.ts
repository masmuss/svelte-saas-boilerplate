import { describe, expect, it } from 'vitest';
import { consumeRateLimit } from './rate-limit.js';
import { MemoryRateLimitStore } from './rate-limit-store.js';

describe('consumeRateLimit', () => {
	it('allows requests up to the limit, then blocks', async () => {
		const key = `test:${crypto.randomUUID()}`;

		expect((await consumeRateLimit(key, 2, 60_000)).allowed).toBe(true);
		expect((await consumeRateLimit(key, 2, 60_000)).allowed).toBe(true);

		const blocked = await consumeRateLimit(key, 2, 60_000);
		expect(blocked.allowed).toBe(false);
		expect(blocked.retryAfter).toBeGreaterThan(0);
	});

	it('resets the memory bucket after the window expires', async () => {
		const store = new MemoryRateLimitStore();
		const key = `test:${crypto.randomUUID()}`;

		expect((await store.consume(key, 1, 0)).allowed).toBe(true);
		expect((await store.consume(key, 1, 0)).allowed).toBe(true);
	});
});
