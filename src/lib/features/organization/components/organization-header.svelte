<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import PencilIcon from 'phosphor-svelte/lib/PencilIcon';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';
	import { getOrganizationInitials } from '../organization-format.js';

	let {
		organization,
		planKey,
		status,
		canUpdate,
		canViewMembers,
		onEditDetails
	}: {
		organization: { name: string; slug: string };
		planKey: string | null;
		status: string | null;
		canUpdate: boolean;
		canViewMembers: boolean;
		onEditDetails: () => void;
	} = $props();
</script>

<header class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
	<div class="flex min-w-0 items-center gap-4">
		<Avatar.Root class="size-16 rounded-xl">
			<Avatar.Fallback class="rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
				{getOrganizationInitials(organization.name)}
			</Avatar.Fallback>
		</Avatar.Root>
		<div class="flex min-w-0 flex-col gap-2">
			<div class="flex flex-col gap-1">
				<h1 class="truncate text-2xl font-bold">{organization.name}</h1>
				<p class="truncate text-sm text-muted-foreground">{organization.slug}</p>
			</div>
			<div class="flex flex-wrap gap-2">
				<Badge variant="secondary">{planKey ?? 'Free'}</Badge>
				<Badge variant="outline">{status ?? 'inactive'}</Badge>
			</div>
		</div>
	</div>
	<div class="flex flex-wrap items-center gap-2">
		{#if canViewMembers}
			<Button href={resolve('/dashboard/members')} variant="outline">
				<UsersThreeIcon data-icon="inline-start" aria-hidden="true" />
				Manage members
			</Button>
		{/if}
		{#if canUpdate}
			<Button onclick={onEditDetails}>
				<PencilIcon data-icon="inline-start" aria-hidden="true" />
				Edit details
			</Button>
		{/if}
	</div>
</header>
