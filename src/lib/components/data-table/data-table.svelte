<script lang="ts" generics="TData extends RowData">
	import { FlexRender, type RowData } from '@tanstack/svelte-table';
	import ArrowDownIcon from 'phosphor-svelte/lib/ArrowDownIcon';
	import ArrowUpIcon from 'phosphor-svelte/lib/ArrowUpIcon';
	import CaretUpDownIcon from 'phosphor-svelte/lib/CaretUpDownIcon';
	import * as Table from '#lib/components/ui/table/index.js';
	import type { Snippet } from 'svelte';
	import type { DataTableInstance } from './features.js';

	let {
		table,
		caption,
		empty,
		class: className
	}: {
		table: DataTableInstance<TData>;
		/** Announced to screen readers; the table itself stays visually unchanged. */
		caption?: string;
		/** Shown instead of the table when there are no rows. */
		empty?: Snippet;
		class?: string;
	} = $props();

	const headerGroups = $derived(table.getHeaderGroups());
	const rows = $derived(table.getRowModel().rows);
	const sorting = $derived(table.atoms.sorting.get());

	function sortDirection(columnId: string): false | 'asc' | 'desc' {
		const entry = sorting.find((item) => item.id === columnId);
		return entry ? (entry.desc ? 'desc' : 'asc') : false;
	}

	function ariaSort(sorted: false | 'asc' | 'desc') {
		if (sorted === 'asc') return 'ascending';
		if (sorted === 'desc') return 'descending';
		return 'none';
	}
</script>

{#if rows.length === 0 && empty}
	{@render empty()}
{:else}
	<Table.Root class={className}>
		{#if caption}
			<Table.Caption class="sr-only">{caption}</Table.Caption>
		{/if}
		<Table.Header>
			{#each headerGroups as headerGroup (headerGroup.id)}
				<Table.Row>
					{#each headerGroup.headers as header (header.id)}
						<Table.Head
							aria-sort={header.column.getCanSort()
								? ariaSort(sortDirection(header.column.id))
								: undefined}
						>
							{#if !header.isPlaceholder}
								{#if header.column.getCanSort()}
									<button
										type="button"
										class="flex items-center gap-1"
										onclick={header.column.getToggleSortingHandler()}
									>
										<FlexRender {header} />
										{#if sortDirection(header.column.id) === 'asc'}
											<ArrowUpIcon aria-hidden="true" />
										{:else if sortDirection(header.column.id) === 'desc'}
											<ArrowDownIcon aria-hidden="true" />
										{:else}
											<CaretUpDownIcon aria-hidden="true" />
										{/if}
									</button>
								{:else}
									<FlexRender {header} />
								{/if}
							{/if}
						</Table.Head>
					{/each}
				</Table.Row>
			{/each}
		</Table.Header>
		<Table.Body>
			{#each rows as row (row.id)}
				<Table.Row>
					{#each row.getVisibleCells() as cell (cell.id)}
						<Table.Cell>
							<FlexRender {cell} />
						</Table.Cell>
					{/each}
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
{/if}
