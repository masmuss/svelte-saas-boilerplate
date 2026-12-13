<script lang="ts">
	import { createTable, renderSnippet } from '@tanstack/svelte-table';
	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	import { Badge, type BadgeVariant } from '#lib/components/ui/badge/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import {
		DataTable,
		DataTableCard,
		DataTableEmpty,
		DataTablePagination,
		DataTableToolbar,
		createTableUrlState,
		dataTableFeatures,
		type DataTableColumnDef
	} from '#lib/components/data-table/index.js';
	import { formatShortDate } from '#lib/format.js';
	import type { InvitationItem } from '#lib/types.ts';
	import {
		ALL_INVITATION_STATUS_FILTER,
		getInvitationStatusLabel,
		getInvitationStatusOptions,
		getInvitationStatusTone
	} from '../invitation-utils.js';
	import { splitRoles } from '../member-utils.js';
	import InvitationRowActions from './invitation-row-actions.svelte';

	let {
		invitations,
		canResend = false,
		canCancel = false
	}: {
		invitations: InvitationItem[];
		canResend?: boolean;
		canCancel?: boolean;
	} = $props();

	const statusOptions = $derived(getInvitationStatusOptions(invitations));
	const urlState = createTableUrlState('invitations');

	const columns: DataTableColumnDef<InvitationItem>[] = [
		{
			accessorKey: 'email',
			header: 'Email',
			cell: ({ row }) => renderSnippet(emailCell, row.original)
		},
		{
			accessorKey: 'role',
			header: 'Role',
			cell: ({ row }) => renderSnippet(roleCell, row.original)
		},
		{
			accessorKey: 'status',
			header: 'Status',
			filterFn: (row, columnId, filterValue) =>
				!filterValue || row.getValue(columnId) === filterValue,
			cell: ({ row }) => renderSnippet(statusCell, row.original)
		},
		{
			accessorKey: 'createdAt',
			header: 'Sent',
			cell: ({ row }) => renderSnippet(sentCell, row.original)
		},
		{
			id: 'actions',
			header: '',
			enableSorting: false,
			enableGlobalFilter: false,
			enableHiding: false,
			cell: ({ row }) => renderSnippet(actionsCell, row.original)
		}
	];

	const table = createTable({
		features: dataTableFeatures,
		columns,
		globalFilterFn: 'includesString',
		get data() {
			return invitations;
		},
		...urlState.tableOptions
	});

	const rows = $derived(table.getRowModel().rows);
	const statusFilter = $derived(
		String(
			table.atoms.columnFilters.get().find((filter) => filter.id === 'status')?.value ??
				ALL_INVITATION_STATUS_FILTER
		)
	);

	function updateStatus(value: string) {
		table
			.getColumn('status')
			?.setFilterValue(value === ALL_INVITATION_STATUS_FILTER ? undefined : value);
	}

	function statusVariant(value: string): BadgeVariant {
		const tone = getInvitationStatusTone(value);
		if (tone === 'expired') return 'destructive';
		if (tone === 'pending') return 'secondary';
		return 'outline';
	}
</script>

{#snippet emailCell(invitation: InvitationItem)}
	<span class="font-medium break-all">{invitation.email}</span>
{/snippet}

{#snippet roleCell(invitation: InvitationItem)}
	<div class="flex flex-wrap gap-1">
		{#each splitRoles(invitation.role) as role (role)}
			<Badge variant="outline" class="capitalize">{role}</Badge>
		{/each}
	</div>
{/snippet}

{#snippet statusCell(invitation: InvitationItem)}
	<Badge variant={statusVariant(invitation.status)}>
		{getInvitationStatusLabel(invitation.status)}
	</Badge>
{/snippet}

{#snippet sentCell(invitation: InvitationItem)}
	<span class="whitespace-nowrap text-muted-foreground">
		{formatShortDate(invitation.createdAt)}
	</span>
{/snippet}

{#snippet actionsCell(invitation: InvitationItem)}
	<div class="flex justify-end">
		<InvitationRowActions {invitation} {canResend} {canCancel} />
	</div>
{/snippet}

{#if invitations.length === 0}
	<DataTableEmpty
		title="No pending invitations"
		description="Invitations sent to teammates will appear here."
	>
		{#snippet icon()}
			<PaperPlaneIcon aria-hidden="true" />
		{/snippet}
	</DataTableEmpty>
{:else}
	<div class="flex flex-col gap-4">
		<DataTableToolbar {table} placeholder="Search invitations..." ariaLabel="Search invitations">
			<Select.Root
				type="single"
				value={statusFilter}
				onValueChange={(value) => {
					if (value) updateStatus(value);
				}}
			>
				<Select.Trigger class="w-44" aria-label="Filter by status">
					<span class="text-muted-foreground">Status:</span>
					<Select.Value />
				</Select.Trigger>
				<Select.Content>
					<Select.Group>
						<Select.Item value={ALL_INVITATION_STATUS_FILTER} label="All">All</Select.Item>
						{#each statusOptions as option (option)}
							<Select.Item value={option} label={getInvitationStatusLabel(option)}>
								{getInvitationStatusLabel(option)}
							</Select.Item>
						{/each}
					</Select.Group>
				</Select.Content>
			</Select.Root>
		</DataTableToolbar>

		{#if rows.length === 0}
			<DataTableEmpty
				title="No matching invitations"
				description="Try another email or status filter."
			>
				{#snippet icon()}
					<PaperPlaneIcon aria-hidden="true" />
				{/snippet}
			</DataTableEmpty>
		{:else}
			<DataTableCard>
				<DataTable {table} caption="Organization invitations" class="min-w-[680px]" />
				{#snippet pagination()}
					<DataTablePagination {table} />
				{/snippet}
			</DataTableCard>
		{/if}
	</div>
{/if}
