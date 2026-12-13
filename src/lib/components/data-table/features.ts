import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	filterFns,
	globalFilteringFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFns,
	tableFeatures,
	type ColumnDef,
	type RowData,
	type SvelteTable
} from '@tanstack/svelte-table';

/**
 * Shared feature set for every table in the app. Add features here once so all
 * consumers get the same sorting, filtering and pagination behavior.
 */
export const dataTableFeatures = tableFeatures({
	rowSortingFeature,
	columnFilteringFeature,
	globalFilteringFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	columnVisibilityFeature,
	sortedRowModel: createSortedRowModel(),
	filteredRowModel: createFilteredRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	sortFns,
	filterFns
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableInstance<TData extends RowData> = SvelteTable<DataTableFeatures, TData>;
export type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<
	DataTableFeatures,
	TData,
	TValue
>;
