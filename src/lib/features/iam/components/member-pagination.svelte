<script lang="ts">
	import * as Pagination from '#lib/components/ui/pagination/index.js';
	import { getPageRange } from '#lib/pagination.js';

	let {
		itemCount,
		pageSize,
		page = $bindable(1)
	}: { itemCount: number; pageSize: number; page?: number } = $props();

	const range = $derived(getPageRange(itemCount, page, pageSize));
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<p class="text-sm text-muted-foreground tabular-nums">
		Showing {range.firstItem} to {range.lastItem} of {itemCount}
	</p>
	<Pagination.Root count={itemCount} perPage={pageSize} bind:page class="mx-0 w-auto">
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
