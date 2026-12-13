<script lang="ts">
	import { navigating, page } from '$app/state';
	import { onMount } from 'svelte';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import TableLoadingCard from '#lib/components/table-loading-card.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import {
		InvitationList,
		InviteMemberDialog,
		MemberList,
		countPendingInvitations,
		isAtSeatCapacity
	} from '#lib/features/iam/index.js';
	import type { PageProps } from './$types';

	type MembersTab = 'members' | 'invitations';

	function tabFromUrl(value: string | null): MembersTab {
		return value === 'invitations' ? 'invitations' : 'members';
	}

	let { data }: PageProps = $props();

	let activeTab = $state<MembersTab>(tabFromUrl(page.url.searchParams.get('tab')));
	const loading = $derived(navigating?.to?.route.id === '/dashboard/members');
	const atCapacity = $derived(
		isAtSeatCapacity(
			data.entitlements.seats,
			data.members.length,
			countPendingInvitations(data.invitations)
		)
	);
	const seatSummary = $derived(
		data.entitlements.seats > 0
			? `${data.members.length} of ${data.entitlements.seats} seats used`
			: `${data.members.length} members`
	);

	onMount(() => {
		const syncFromLocation = () => {
			activeTab = tabFromUrl(new URL(window.location.href).searchParams.get('tab'));
		};
		window.addEventListener('popstate', syncFromLocation);
		return () => window.removeEventListener('popstate', syncFromLocation);
	});

	function handleTabChange(value: string) {
		activeTab = tabFromUrl(value);
		const url = new URL(window.location.href);
		url.searchParams.set('tab', activeTab);
		history.replaceState(history.state, '', url);
	}
</script>

<svelte:head>
	<title>Members | Svelte Boilerplate</title>
</svelte:head>

{#if !data.allowed}
	<PermissionDenied
		title="Members unavailable"
		description="Your role does not include permission to manage organization members."
	/>
{:else}
	<div class="flex flex-col gap-6">
		<header class="flex flex-wrap items-end justify-between gap-3">
			<div class="flex flex-col gap-1">
				<div class="flex flex-wrap items-center gap-2">
					<h1 class="text-2xl font-bold">Members</h1>
					<Badge variant="secondary">{seatSummary}</Badge>
				</div>
				<p class="text-sm text-muted-foreground">
					Manage who belongs to the active organization and what they can do.
				</p>
			</div>
			{#if data.canInvite}<InviteMemberDialog form={data.form} {atCapacity} />{/if}
		</header>

		<Tabs.Root value={activeTab} onValueChange={handleTabChange} class="gap-4">
			<Tabs.List class="w-fit">
				<Tabs.Trigger value="members">
					Members
					<Badge variant="secondary">{data.members.length}</Badge>
				</Tabs.Trigger>
				<Tabs.Trigger value="invitations">
					Invitations
					<Badge variant="secondary">{data.invitations.length}</Badge>
				</Tabs.Trigger>
			</Tabs.List>

			<Tabs.Content value="members" class="flex flex-col gap-4">
				{#if loading}
					<TableLoadingCard label="members" />
				{:else}
					<MemberList
						members={data.members}
						currentUserId={data.user.id}
						currentUserRole={data.currentUserRole}
						canChangeRole={data.canChangeRole}
						canRemove={data.canRemove}
					/>
				{/if}
			</Tabs.Content>

			<Tabs.Content value="invitations" class="flex flex-col gap-4">
				{#if loading}
					<TableLoadingCard label="invitations" />
				{:else}
					<InvitationList
						invitations={data.invitations}
						canResend={data.canResendInvitations}
						canCancel={data.canCancelInvitations}
					/>
				{/if}
			</Tabs.Content>
		</Tabs.Root>
	</div>
{/if}
