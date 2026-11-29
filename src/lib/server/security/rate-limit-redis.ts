import type { RedisClient } from 'bun';
import type { RateLimitResult, RateLimitStore } from './rate-limit-store.ts';

const INCREMENT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
return { count, ttl }
`;

export class RedisRateLimitStore implements RateLimitStore {
	readonly name = 'redis' as const;

	constructor(private readonly client: RedisClient) {}

	async consume(key: string, max: number, windowMs: number): Promise<RateLimitResult> {
		if (!Number.isInteger(max) || max <= 0) {
			throw new RangeError('Rate limit max must be a positive integer');
		}
		if (!Number.isInteger(windowMs) || windowMs <= 0) {
			throw new RangeError('Rate limit window must be a positive integer');
		}

		const result = (await this.client.send('EVAL', [
			INCREMENT_SCRIPT,
			'1',
			`rate-limit:${key}`,
			String(windowMs)
		])) as [number, number];
		const [count, ttl] = result;

		return {
			allowed: count <= max,
			retryAfter: count <= max ? 0 : Math.max(1, Math.ceil(ttl / 1000))
		};
	}

	async close(): Promise<void> {
		this.client.close();
	}
}

export function createRedisRateLimitStore(client: RedisClient): RedisRateLimitStore {
	return new RedisRateLimitStore(client);
}
