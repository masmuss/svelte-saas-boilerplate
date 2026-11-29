<script lang="ts">
	import { navigating } from '$app/state';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { InvitationList, InviteMemberForm, MemberList } from '#lib/features/iam/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const loading = $derived(navigating?.to?.route.id === '/dashboard/members');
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
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold">Members</h1>
			<p class="text-sm text-muted-foreground">
				Manage who belongs to the active organization and what they can do.
			</p>
		</div>

		{#if data.canInvite}
			<Card.Root class="max-w-xl">
				<Card.Header>
					<Card.Title>Invite a member</Card.Title>
					<Card.Description>We will email an invitation to join this organization.</Card.Description
					>
				</Card.Header>
				<Card.Content>
					<InviteMemberForm form={data.form} />
				</Card.Content>
			</Card.Root>
		{/if}

		{#if loading}
			<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
				<span class="sr-only">Loading members</span>
				<Skeleton class="h-24 w-full" />
				<Skeleton class="h-24 w-full" />
			</div>
		{:else}
			<MemberList members={data.members} canInvite={data.canInvite} canManage={data.canManage} />
			<InvitationList
				invitations={data.invitations}
				canResend={data.canResendInvitations}
				canCancel={data.canCancelInvitations}
			/>
		{/if}
	</div>
{/if}
