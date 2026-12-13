import { onMount } from 'svelte';
import { page } from '$app/state';
import type {
	ColumnFiltersState,
	PaginationState,
	SortingState,
	Updater,
	ColumnVisibilityState
} from '@tanstack/svelte-table';
import { SvelteURL } from 'svelte/reactivity';

const DEFAULT_PAGE_SIZE = 10;

function resolveUpdater<T>(updater: Updater<T>, current: T): T {
	return typeof updater === 'function' ? (updater as (previous: T) => T)(current) : updater;
}

function parseSorting(value: string | null): SortingState {
	if (!value) return [];
	return value.split(',').flatMap((entry) => {
		const [id, direction] = entry.split(':');
		if (!id || (direction !== 'asc' && direction !== 'desc')) return [];
		return [{ id, desc: direction === 'desc' }];
	});
}

function serializeSorting(sorting: SortingState): string | null {
	if (sorting.length === 0) return null;
	return sorting.map((entry) => `${entry.id}:${entry.desc ? 'desc' : 'asc'}`).join(',');
}

function parseColumnFilters(value: string | null): ColumnFiltersState {
	if (!value) return [];
	try {
		const parsed: unknown = JSON.parse(value);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(entry): entry is { id: string; value: unknown } =>
				typeof entry === 'object' && entry !== null && 'id' in entry && typeof entry.id === 'string'
		);
	} catch {
		return [];
	}
}

interface SearchParams {
	get(name: string): string | null;
}

function parseColumnVisibility(value: string | null): ColumnVisibilityState {
	if (!value) return {};
	return Object.fromEntries(
		value
			.split(',')
			.map((id) => id.trim())
			.filter(Boolean)
			.map((id) => [id, false])
	);
}

function serializeColumnVisibility(visibility: ColumnVisibilityState): string | null {
	const hidden = Object.entries(visibility)
		.filter(([, visible]) => !visible)
		.map(([id]) => id);
	return hidden.length > 0 ? hidden.join(',') : null;
}

function parsePagination(
	params: SearchParams,
	prefix: string,
	defaultPageSize: number
): PaginationState {
	const pageNumber = Number(params.get(`${prefix}.page`) ?? '1');
	const pageSize = Number(params.get(`${prefix}.size`) ?? defaultPageSize);
	return {
		pageIndex: Number.isFinite(pageNumber) && pageNumber > 0 ? Math.floor(pageNumber) - 1 : 0,
		pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : defaultPageSize
	};
}

/**
 * Keeps a table's filter, sort and pagination state in the URL so a view can be
 * shared or restored. Spread `tableOptions` into `createTable`.
 *
 * `prefix` namespaces the query params, so several tables can share one page.
 */
export function createTableUrlState(prefix: string, defaultPageSize = DEFAULT_PAGE_SIZE) {
	const initialParams = page.url.searchParams;

	let globalFilter = $state(initialParams.get(`${prefix}.q`) ?? '');
	let sorting = $state<SortingState>(parseSorting(initialParams.get(`${prefix}.sort`)));
	let columnFilters = $state<ColumnFiltersState>(
		parseColumnFilters(initialParams.get(`${prefix}.filter`))
	);
	let pagination = $state<PaginationState>(parsePagination(initialParams, prefix, defaultPageSize));
	let columnVisibility = $state<ColumnVisibilityState>(
		parseColumnVisibility(initialParams.get(`${prefix}.hide`))
	);

	function syncUrl() {
		if (typeof window === 'undefined') return;

		const url = new SvelteURL(window.location.href);
		const params = url.searchParams;
		const setOrDelete = (key: string, value: string | null) => {
			if (value === null || value === '') params.delete(key);
			else params.set(key, value);
		};

		setOrDelete(`${prefix}.q`, globalFilter);
		setOrDelete(`${prefix}.sort`, serializeSorting(sorting));
		setOrDelete(
			`${prefix}.filter`,
			columnFilters.length > 0 ? JSON.stringify(columnFilters) : null
		);
		setOrDelete(
			`${prefix}.page`,
			pagination.pageIndex > 0 ? String(pagination.pageIndex + 1) : null
		);
		setOrDelete(
			`${prefix}.size`,
			pagination.pageSize === defaultPageSize ? null : String(pagination.pageSize)
		);
		setOrDelete(`${prefix}.hide`, serializeColumnVisibility(columnVisibility));

		history.replaceState(history.state, '', url);
	}

	onMount(() => {
		const restoreFromLocation = () => {
			const params = new URL(window.location.href).searchParams;
			globalFilter = params.get(`${prefix}.q`) ?? '';
			sorting = parseSorting(params.get(`${prefix}.sort`));
			columnFilters = parseColumnFilters(params.get(`${prefix}.filter`));
			pagination = parsePagination(params, prefix, defaultPageSize);
			columnVisibility = parseColumnVisibility(params.get(`${prefix}.hide`));
		};

		window.addEventListener('popstate', restoreFromLocation);
		return () => window.removeEventListener('popstate', restoreFromLocation);
	});

	const tableOptions = {
		// Per-slice getters stay live when this object is spread into createTable.
		state: {
			get globalFilter() {
				return globalFilter;
			},
			get sorting() {
				return sorting;
			},
			get columnFilters() {
				return columnFilters;
			},
			get pagination() {
				return pagination;
			},
			get columnVisibility() {
				return columnVisibility;
			}
		},
		onGlobalFilterChange: (updater: Updater<string>) => {
			globalFilter = resolveUpdater(updater, globalFilter);
			syncUrl();
		},
		onSortingChange: (updater: Updater<SortingState>) => {
			sorting = resolveUpdater(updater, sorting);
			syncUrl();
		},
		onColumnFiltersChange: (updater: Updater<ColumnFiltersState>) => {
			columnFilters = resolveUpdater(updater, columnFilters);
			syncUrl();
		},
		onPaginationChange: (updater: Updater<PaginationState>) => {
			pagination = resolveUpdater(updater, pagination);
			syncUrl();
		},
		onColumnVisibilityChange: (updater: Updater<ColumnVisibilityState>) => {
			columnVisibility = resolveUpdater(updater, columnVisibility);
			syncUrl();
		}
	};

	return { tableOptions };
}
