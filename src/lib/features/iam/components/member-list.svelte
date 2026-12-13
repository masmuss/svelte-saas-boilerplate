<script lang="ts">
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';
	import type { MemberItem } from '#lib/types.ts';
	import { clampPage, paginate } from '#lib/pagination.js';
	import { ALL_ROLES_FILTER, MEMBERS_PAGE_SIZE, filterMembers } from '../member-utils.js';
	import ListPagination from './list-pagination.svelte';
	import MemberCard from './member-card.svelte';
	import MemberTable from './member-table.svelte';
	import MemberToolbar from './member-toolbar.svelte';
	import TableCard from './table-card.svelte';
	import TableEmptyState from './table-empty-state.svelte';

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

	let search = $state('');
	let role = $state(ALL_ROLES_FILTER);
	let page = $state(1);

	const filteredMembers = $derived(filterMembers(members, { query: search, role }));
	const safePage = $derived(clampPage(page, filteredMembers.length, MEMBERS_PAGE_SIZE));
	const visibleMembers = $derived(paginate(filteredMembers, safePage, MEMBERS_PAGE_SIZE));

	function updateSearch(value: string) {
		search = value;
		page = 1;
	}

	function updateRole(value: string) {
		role = value;
		page = 1;
	}
</script>

<div class="flex flex-col gap-4">
	<MemberToolbar {search} {role} onSearchChange={updateSearch} onRoleChange={updateRole} />

	{#if filteredMembers.length === 0}
		<TableEmptyState
			title={members.length > 0 ? 'No matching members' : 'No members yet'}
			description={members.length > 0
				? 'Try another name, email, or role filter.'
				: 'Members of this organization will appear here.'}
		>
			{#snippet icon()}
				<UsersThreeIcon aria-hidden="true" />
			{/snippet}
		</TableEmptyState>
	{:else}
		<div class="hidden md:block">
			<TableCard>
				<MemberTable
					members={visibleMembers}
					allMembers={members}
					{canChangeRole}
					{canRemove}
					{currentUserId}
				/>
				{#snippet pagination()}
					<ListPagination
						itemCount={filteredMembers.length}
						pageSize={MEMBERS_PAGE_SIZE}
						page={safePage}
						onPageChange={(next) => (page = next)}
					/>
				{/snippet}
			</TableCard>
		</div>
		<div class="flex flex-col gap-3 md:hidden">
			{#each visibleMembers as member (member.id)}
				<MemberCard {member} {members} {canChangeRole} {canRemove} {currentUserId} />
			{/each}
			<ListPagination
				itemCount={filteredMembers.length}
				pageSize={MEMBERS_PAGE_SIZE}
				page={safePage}
				onPageChange={(next) => (page = next)}
			/>
		</div>
	{/if}
</div>
