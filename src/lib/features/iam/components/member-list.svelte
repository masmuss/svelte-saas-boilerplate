<script lang="ts">
	import type { MemberItem } from '#lib/types.ts';
	import { paginate } from '#lib/pagination.js';
	import { ALL_ROLES_FILTER, MEMBERS_PAGE_SIZE, filterMembers } from '../member-utils.js';
	import MemberEmptyState from './member-empty-state.svelte';
	import MemberPagination from './member-pagination.svelte';
	import MemberTable from './member-table.svelte';
	import MemberToolbar from './member-toolbar.svelte';

	let { members, canManage = false }: { members: MemberItem[]; canManage?: boolean } = $props();

	let search = $state('');
	let role = $state(ALL_ROLES_FILTER);
	let page = $state(1);

	const filteredMembers = $derived(filterMembers(members, { query: search, role }));
	const visibleMembers = $derived(paginate(filteredMembers, page, MEMBERS_PAGE_SIZE));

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
		<MemberTable members={visibleMembers} {canManage} />
		<MemberPagination itemCount={filteredMembers.length} pageSize={MEMBERS_PAGE_SIZE} bind:page />
	{/if}
</div>
