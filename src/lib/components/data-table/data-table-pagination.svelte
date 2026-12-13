<script lang="ts" generics="TData extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import * as Pagination from '#lib/components/ui/pagination/index.js';
	import { getPageRange } from '#lib/pagination.js';
	import type { DataTableInstance } from './features.js';

	let { table }: { table: DataTableInstance<TData> } = $props();

	const pagination = $derived(table.atoms.pagination.get());
	const rowCount = $derived(table.getRowCount());
	const range = $derived(getPageRange(rowCount, pagination.pageIndex + 1, pagination.pageSize));
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<p class="text-sm text-muted-foreground tabular-nums">
		Showing {range.firstItem} to {range.lastItem} of {rowCount}
	</p>
	<Pagination.Root
		count={rowCount}
		perPage={pagination.pageSize}
		page={pagination.pageIndex + 1}
		onPageChange={(next: number) => table.setPageIndex(next - 1)}
		class="mx-0 w-auto"
	>
		{#snippet children({ pages, currentPage })}
			<Pagination.Content>
				<Pagination.Item><Pagination.Previous /></Pagination.Item>
				{#each pages as item (item.key)}
					<Pagination.Item>
						{#if item.type === 'ellipsis'}
							<Pagination.Ellipsis />
						{:else}
							<Pagination.Link page={item} isActive={currentPage === item.value} />
						{/if}
					</Pagination.Item>
				{/each}
				<Pagination.Item><Pagination.Next /></Pagination.Item>
			</Pagination.Content>
		{/snippet}
	</Pagination.Root>
</div>
