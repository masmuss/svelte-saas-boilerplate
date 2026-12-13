<script lang="ts">
	import type { MemberItem } from '#lib/types.ts';
	import { paginate } from '#lib/pagination.js';
	import {
		ALL_ROLES_FILTER,
		MEMBERS_PAGE_SIZE,
		clampPage,
		filterMembers
	} from '../member-utils.js';
	import MemberCard from './member-card.svelte';
	import MemberEmptyState from './member-empty-state.svelte';
	import MemberPagination from './member-pagination.svelte';
	import MemberTable from './member-table.svelte';
	import MemberToolbar from './member-toolbar.svelte';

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
		<MemberEmptyState hasMembers={members.length > 0} />
	{:else}
		<div class="hidden md:block">
			<MemberTable
				members={visibleMembers}
				allMembers={members}
				{canChangeRole}
				{canRemove}
				{currentUserId}
			/>
		</div>
		<div class="flex flex-col gap-3 md:hidden">
			{#each visibleMembers as member (member.id)}
				<MemberCard {member} {members} {canChangeRole} {canRemove} {currentUserId} />
			{/each}
		</div>
		<MemberPagination
			itemCount={filteredMembers.length}
			pageSize={MEMBERS_PAGE_SIZE}
			page={safePage}
			onPageChange={(next) => (page = next)}
		/>
	{/if}
</div>
