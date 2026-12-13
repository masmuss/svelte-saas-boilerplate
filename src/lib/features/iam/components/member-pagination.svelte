<script lang="ts">
	import * as Pagination from '#lib/components/ui/pagination/index.js';
	import { getPageRange } from '#lib/pagination.js';
	import { clampPage } from '../member-utils.js';

	let {
		itemCount,
		pageSize,
		page = 1,
		onPageChange
	}: {
		itemCount: number;
		pageSize: number;
		page?: number;
		onPageChange?: (page: number) => void;
	} = $props();

	const safePage = $derived(clampPage(page, itemCount, pageSize));
	const range = $derived(getPageRange(itemCount, safePage, pageSize));
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<p class="text-sm text-muted-foreground tabular-nums">
		Showing {range.firstItem} to {range.lastItem} of {itemCount}
	</p>
	<Pagination.Root
		count={itemCount}
		perPage={pageSize}
		page={safePage}
		{onPageChange}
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
