<script lang="ts" generics="TData extends RowData">
	import type { RowData } from '@tanstack/svelte-table';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import ColumnsIcon from 'phosphor-svelte/lib/ColumnsIcon';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import type { DataTableInstance } from './features.js';

	let { table }: { table: DataTableInstance<TData> } = $props();

	const visibility = $derived(table.atoms.columnVisibility.get());
	const hideableColumns = $derived(table.getAllColumns().filter((column) => column.getCanHide()));

	function columnLabel(columnId: string): string {
		const spaced = columnId.replaceAll(/([a-z])([A-Z])/g, '$1 $2').replaceAll(/[-_]/g, ' ');
		return spaced.charAt(0).toUpperCase() + spaced.slice(1);
	}
</script>

{#if hideableColumns.length > 0}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" size="sm">
					<ColumnsIcon data-icon="inline-start" aria-hidden="true" />
					Columns
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="min-w-40">
			<DropdownMenu.Label>Toggle columns</DropdownMenu.Label>
			{#each hideableColumns as column (column.id)}
				<DropdownMenu.Item onclick={() => column.toggleVisibility()}>
					{#if visibility[column.id] !== false}
						<CheckIcon aria-hidden="true" />
					{:else}
						<span class="size-4" aria-hidden="true"></span>
					{/if}
					{columnLabel(column.id)}
				</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/if}
