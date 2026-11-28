export interface RateLimitResult {
	allowed: boolean;
	retryAfter: number;
}

export interface RateLimitStore {
	readonly name: 'memory' | 'redis';
	consume(key: string, max: number, windowMs: number): Promise<RateLimitResult>;
	close?(): Promise<void>;
}

interface Bucket {
	count: number;
	resetAt: number;
}

export class MemoryRateLimitStore implements RateLimitStore {
	readonly name = 'memory' as const;
	private readonly buckets = new Map<string, Bucket>();

	async consume(key: string, max: number, windowMs: number): Promise<RateLimitResult> {
		const now = Date.now();
		for (const [bucketKey, bucket] of this.buckets) {
			if (now >= bucket.resetAt) this.buckets.delete(bucketKey);
		}

		const bucket = this.buckets.get(key);
		if (!bucket || now >= bucket.resetAt) {
			this.buckets.set(key, { count: 1, resetAt: now + windowMs });
			return { allowed: true, retryAfter: 0 };
		}
		if (bucket.count >= max) {
			return { allowed: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
		}

		bucket.count += 1;
		return { allowed: true, retryAfter: 0 };
	}
}
