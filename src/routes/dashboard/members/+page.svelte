<script lang="ts">
	import { navigating, page } from '$app/state';
	import { onMount } from 'svelte';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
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
		const url = new URL(page.url.href);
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
			<Card.Root class="gap-0 py-0">
				<Card.Header class="py-4">
					<Tabs.List>
						<Tabs.Trigger value="members">
							Members
							<Badge variant="secondary">{data.members.length}</Badge>
						</Tabs.Trigger>
						<Tabs.Trigger value="invitations">
							Invitations
							<Badge variant="secondary">{data.invitations.length}</Badge>
						</Tabs.Trigger>
					</Tabs.List>
				</Card.Header>
				<Card.Content class="p-4 md:p-6">
					<Tabs.Content value="members">
						{#if loading}
							<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
								<span class="sr-only">Loading members</span>
								<Skeleton class="h-20 w-full" />
								<Skeleton class="h-20 w-full" />
							</div>
						{:else}
							<MemberList
								members={data.members}
								currentUserId={data.user.id}
								canChangeRole={data.canChangeRole}
								canRemove={data.canRemove}
							/>
						{/if}
					</Tabs.Content>
					<Tabs.Content value="invitations">
						{#if loading}
							<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
								<span class="sr-only">Loading invitations</span>
								<Skeleton class="h-16 w-full" />
								<Skeleton class="h-16 w-full" />
							</div>
						{:else}
							<InvitationList
								invitations={data.invitations}
								canResend={data.canResendInvitations}
								canCancel={data.canCancelInvitations}
							/>
						{/if}
					</Tabs.Content>
				</Card.Content>
			</Card.Root>
		</Tabs.Root>
	</div>
{/if}
