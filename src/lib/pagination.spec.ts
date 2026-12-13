import { describe, expect, it } from 'vitest';
import { clampPage, getPageRange, paginate } from './pagination.js';

describe('pagination helpers', () => {
	it('returns the requested page', () => {
		expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
		expect(paginate([1, 2, 3], 0, 2)).toEqual([1, 2]);
	});

	it('describes the visible item range', () => {
		expect(getPageRange(5, 2, 2)).toEqual({ firstItem: 3, lastItem: 4 });
		expect(getPageRange(0, 1, 10)).toEqual({ firstItem: 0, lastItem: 0 });
	});

	it('clamps pages to the available range', () => {
		expect(clampPage(3, 10, 10)).toBe(1);
		expect(clampPage(0, 25, 10)).toBe(1);
		expect(clampPage(3, 25, 10)).toBe(3);
		expect(clampPage(5, 0, 10)).toBe(1);
	});
});
