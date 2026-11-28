import type { RedisClientType } from 'redis';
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
	private connection: Promise<void> | undefined;

	constructor(private readonly client: RedisClientType) {}

	async consume(key: string, max: number, windowMs: number): Promise<RateLimitResult> {
		if (!Number.isInteger(max) || max <= 0) {
			throw new RangeError('Rate limit max must be a positive integer');
		}
		if (!Number.isInteger(windowMs) || windowMs <= 0) {
			throw new RangeError('Rate limit window must be a positive integer');
		}

		await this.connect();
		const result = (await this.client.eval(INCREMENT_SCRIPT, {
			keys: [`rate-limit:${key}`],
			arguments: [String(windowMs)]
		})) as [number, number];
		const [count, ttl] = result;

		return {
			allowed: count <= max,
			retryAfter: count <= max ? 0 : Math.max(1, Math.ceil(ttl / 1000))
		};
	}

	async close(): Promise<void> {
		if (this.client.isOpen) await this.client.quit();
	}

	private async connect(): Promise<void> {
		if (this.client.isOpen) return;
		if (!this.connection) {
			this.connection = this.client.connect().then(() => undefined);
		}
		try {
			await this.connection;
		} catch (error) {
			this.connection = undefined;
			throw error;
		}
	}
}

export function createRedisRateLimitStore(client: RedisClientType): RedisRateLimitStore {
	return new RedisRateLimitStore(client);
}
