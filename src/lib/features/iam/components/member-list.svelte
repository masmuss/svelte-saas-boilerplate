<script lang="ts">
	import { createTable, renderSnippet } from '@tanstack/svelte-table';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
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
	import type { MemberItem } from '#lib/types.ts';
	import { ALL_ROLES_FILTER, getInitials, splitRoles } from '../member-utils.js';
	import { organizationRoles } from '../schema.js';
	import MemberCard from './member-card.svelte';
	import MemberRowActions from './member-row-actions.svelte';

	let {
		members,
		canChangeRole = false,
		canRemove = false,
		currentUserId
	}: {
		members: MemberItem[];
		canChangeRole?: boolean;
		canRemove?: boolean;
		currentUserId: string;
	} = $props();

	const urlState = createTableUrlState('members');

	const columns: DataTableColumnDef<MemberItem>[] = [
		{
			id: 'member',
			accessorFn: (member) => `${member.name} ${member.email}`,
			header: 'Member',
			cell: ({ row }) => renderSnippet(memberCell, row.original)
		},
		{
			accessorKey: 'role',
			header: 'Role',
			filterFn: (row, columnId, filterValue) => {
				const value = String(filterValue ?? '');
				if (!value || value === ALL_ROLES_FILTER) return true;
				return splitRoles(String(row.getValue(columnId))).includes(value);
			},
			cell: ({ row }) => renderSnippet(roleCell, row.original)
		},
		{
			accessorKey: 'joinedAt',
			header: 'Joined',
			cell: ({ row }) => renderSnippet(joinedCell, row.original)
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
			return members;
		},
		...urlState.tableOptions
	});

	const rows = $derived(table.getRowModel().rows);
	const roleFilter = $derived(
		String(
			table.atoms.columnFilters.get().find((filter) => filter.id === 'role')?.value ??
				ALL_ROLES_FILTER
		)
	);

	function updateRole(value: string) {
		table.getColumn('role')?.setFilterValue(value === ALL_ROLES_FILTER ? undefined : value);
	}
</script>

{#snippet memberCell(member: MemberItem)}
	<div class="flex min-w-0 items-center gap-3">
		<Avatar.Root class="size-9 rounded-lg">
			<Avatar.Image src={member.image ?? undefined} alt="" />
			<Avatar.Fallback>{getInitials(member.name)}</Avatar.Fallback>
		</Avatar.Root>
		<div class="min-w-0">
			<div class="flex min-w-0 items-center gap-2">
				<span class="truncate font-medium">{member.name}</span>
				{#if member.userId === currentUserId}
					<Badge variant="secondary" class="shrink-0">You</Badge>
				{/if}
			</div>
			<div class="truncate text-xs text-muted-foreground">{member.email}</div>
		</div>
	</div>
{/snippet}

{#snippet roleCell(member: MemberItem)}
	<div class="flex flex-wrap gap-1">
		{#each splitRoles(member.role) as role (role)}
			<Badge variant={role === 'owner' ? 'default' : 'outline'} class="capitalize">{role}</Badge>
		{/each}
	</div>
{/snippet}

{#snippet joinedCell(member: MemberItem)}
	<span class="whitespace-nowrap text-muted-foreground">{formatShortDate(member.joinedAt)}</span>
{/snippet}

{#snippet actionsCell(member: MemberItem)}
	<div class="flex justify-end">
		<MemberRowActions {member} {members} {canChangeRole} {canRemove} {currentUserId} />
	</div>
{/snippet}

<DataTableToolbar {table} placeholder="Search members..." ariaLabel="Search members">
	<Select.Root
		type="single"
		value={roleFilter}
		onValueChange={(value) => {
			if (value) updateRole(value);
		}}
	>
		<Select.Trigger class="w-40" aria-label="Filter by role">
			<span class="text-muted-foreground">Role:</span>
			<Select.Value />
		</Select.Trigger>
		<Select.Content>
			<Select.Group>
				<Select.Item value={ALL_ROLES_FILTER} label="All">All</Select.Item>
				{#each organizationRoles as option (option)}
					<Select.Item value={option} label={option}>{option}</Select.Item>
				{/each}
			</Select.Group>
		</Select.Content>
	</Select.Root>
</DataTableToolbar>

{#if rows.length === 0}
	<DataTableEmpty
		title={members.length > 0 ? 'No matching members' : 'No members yet'}
		description={members.length > 0
			? 'Try another name, email, or role filter.'
			: 'Members of this organization will appear here.'}
	>
		{#snippet icon()}
			<UsersThreeIcon aria-hidden="true" />
		{/snippet}
	</DataTableEmpty>
{:else}
	<div class="hidden md:block">
		<DataTableCard>
			<DataTable {table} caption="Organization members" selectable />
			{#snippet pagination()}
				<DataTablePagination {table} />
			{/snippet}
		</DataTableCard>
	</div>
	<div class="flex flex-col gap-3 md:hidden">
		{#each rows as row (row.id)}
			<MemberCard member={row.original} {members} {canChangeRole} {canRemove} {currentUserId} />
		{/each}
		<DataTablePagination {table} />
	</div>
{/if}
