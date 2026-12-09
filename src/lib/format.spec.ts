import { describe, expect, it } from 'vitest';
import { formatShortDate } from './format.js';

describe('formatShortDate', () => {
	it('formats an ISO date as a short local date', () => {
		expect(formatShortDate('2026-01-02T12:00:00.000Z')).toBe('1/2/2026');
	});
});
