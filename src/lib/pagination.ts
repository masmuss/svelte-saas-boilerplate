export interface PageRange {
	firstItem: number;
	lastItem: number;
}

function normalizedPage(page: number): number {
	return Math.max(1, Math.floor(page));
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): T[] {
	const start = (normalizedPage(page) - 1) * pageSize;
	return items.slice(start, start + pageSize);
}

export function getPageRange(itemCount: number, page: number, pageSize: number): PageRange {
	if (itemCount === 0) return { firstItem: 0, lastItem: 0 };

	const start = (normalizedPage(page) - 1) * pageSize;
	return { firstItem: start + 1, lastItem: Math.min(start + pageSize, itemCount) };
}
