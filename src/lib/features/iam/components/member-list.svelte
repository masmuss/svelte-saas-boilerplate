<script lang="ts">
	import * as Empty from '#lib/components/ui/empty/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThree';
	import MemberCard from './member-card.svelte';

	let {
		members,
		canInvite = false,
		canManage = false
	}: { members: MemberItem[]; canInvite?: boolean; canManage?: boolean } = $props();
</script>

{#if members.length === 0}
	<Empty.Root class="rounded-xl border bg-card py-10">
		<Empty.Header>
			<Empty.Media variant="icon">
				<UsersThreeIcon aria-hidden="true" />
			</Empty.Media>
			<Empty.Title>No members yet</Empty.Title>
			<Empty.Description>
				{canInvite
					? 'Invite a teammate to start working in this organization.'
					: 'Members of this organization will appear here.'}
			</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{:else}
	<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
		{#each members as member (member.id)}
			<MemberCard {member} {canManage} />
		{/each}
	</div>
{/if}
