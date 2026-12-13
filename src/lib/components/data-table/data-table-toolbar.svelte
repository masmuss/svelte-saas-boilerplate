<script lang="ts" generics="TData extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import type { Snippet } from 'svelte';
	import type { DataTableInstance } from './features.js';
	import DataTableColumnVisibility from './data-table-column-visibility.svelte';

	let {
		table,
		placeholder = 'Search...',
		ariaLabel = 'Search table',
		children
	}: {
		table: DataTableInstance<TData>;
		placeholder?: string;
		ariaLabel?: string;
		/** Filter controls rendered next to the search input. */
		children?: Snippet;
	} = $props();

	const globalFilter = $derived(String(table.atoms.globalFilter.get() ?? ''));
</script>

<Card.Root class="py-0">
	<Card.Content class="p-3 md:p-4">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<InputGroup.Root class="w-full sm:w-72">
				<InputGroup.Input
					value={globalFilter}
					oninput={(event) => table.setGlobalFilter(event.currentTarget.value)}
					{placeholder}
					aria-label={ariaLabel}
				/>
				<InputGroup.Addon>
					<MagnifyingGlassIcon aria-hidden="true" />
				</InputGroup.Addon>
			</InputGroup.Root>
			<div class="flex flex-wrap items-center gap-2">
				{@render children?.()}
				<DataTableColumnVisibility {table} />
			</div>
		</div>
	</Card.Content>
</Card.Root>
