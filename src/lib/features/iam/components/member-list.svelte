<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import { clampPage, paginate } from '#lib/pagination.js';
	import { ALL_ROLES_FILTER, MEMBERS_PAGE_SIZE, filterMembers } from '../member-utils.js';
	import MemberCard from './member-card.svelte';
	import MemberEmptyState from './member-empty-state.svelte';
	import ListPagination from './list-pagination.svelte';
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
	<Card.Root class="py-0">
		<Card.Content class="p-3 md:p-4">
			<MemberToolbar {search} {role} onSearchChange={updateSearch} onRoleChange={updateRole} />
		</Card.Content>
	</Card.Root>

	{#if filteredMembers.length === 0}
		<MemberEmptyState hasMembers={members.length > 0} />
	{:else}
		<div class="hidden md:block">
			<Card.Root class="gap-0 py-0">
				<Card.Content class="p-0">
					<MemberTable
						members={visibleMembers}
						allMembers={members}
						{canChangeRole}
						{canRemove}
						{currentUserId}
					/>
				</Card.Content>
				<Card.Footer class="border-t px-4 py-3">
					<div class="w-full">
						<ListPagination
							itemCount={filteredMembers.length}
							pageSize={MEMBERS_PAGE_SIZE}
							page={safePage}
							onPageChange={(next) => (page = next)}
						/>
					</div>
				</Card.Footer>
			</Card.Root>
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
