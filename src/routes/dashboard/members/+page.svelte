<script lang="ts">
	import { navigating } from '$app/state';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import TableLoadingCard from '#lib/components/table-loading-card.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import {
		InvitationList,
		InviteMemberDialog,
		MemberList,
		countPendingInvitations,
		isAtSeatCapacity
	} from '#lib/features/iam/index.js';
	import type { PageProps } from './$types';
	import { Badge } from '#lib/components/ui/badge/index.ts';

	let { data }: PageProps = $props();
	const loading = $derived(navigating?.to?.route.id === '/dashboard/members');
	const atCapacity = $derived(
		isAtSeatCapacity(
			data.entitlements.seats,
			data.members.length,
			countPendingInvitations(data.invitations)
		)
	);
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
				<h1 class="text-2xl font-bold">Members</h1>
				<p class="text-sm text-muted-foreground">
					Manage who belongs to the active organization and what they can do.
				</p>
			</div>
			{#if data.canInvite}<InviteMemberDialog form={data.form} {atCapacity} />{/if}
		</header>

		<Tabs.Root value="members" class="gap-4">
			<Tabs.List>
				<Tabs.Trigger value="members"
					>Members
					<Badge>{data.members.length}</Badge>
				</Tabs.Trigger>
				<Tabs.Trigger value="invitations"
					>Invitations <Badge variant="secondary">{data.invitations.length}</Badge></Tabs.Trigger
				>
			</Tabs.List>

			<Tabs.Content value="members">
				{#if loading}
					<TableLoadingCard label="members" />
				{:else}
					<Card.Root class="py-0">
						<Card.Content class="p-4 md:p-6">
							<MemberList members={data.members} canManage={data.canManage} />
						</Card.Content>
					</Card.Root>
				{/if}
			</Tabs.Content>

			<Tabs.Content value="invitations">
				{#if loading}
					<TableLoadingCard label="invitations" />
				{:else}
					<Card.Root>
						<Card.Content class="p-4 md:p-6">
							<InvitationList
								invitations={data.invitations}
								canResend={data.canResendInvitations}
								canCancel={data.canCancelInvitations}
							/>
						</Card.Content>
					</Card.Root>
				{/if}
			</Tabs.Content>
		</Tabs.Root>
	</div>
{/if}
