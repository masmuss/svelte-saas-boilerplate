<script lang="ts">
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import {
		CreateOrganizationCard,
		OrganizationBillingPanel,
		OrganizationDetailsPanel,
		OrganizationHeader,
		OrganizationMembersPanel,
		OrganizationOverview,
		OrganizationRolesTable
	} from '#lib/features/organization/index.js';
	import { hasPermission } from '#lib/permissions.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const canUpdate = $derived(hasPermission(data.permissions, 'organization:update'));
	const canViewMembers = $derived(hasPermission(data.permissions, 'ac:read'));
	const canViewBilling = $derived(hasPermission(data.permissions, 'billing:read'));
	let activeTab = $state('overview');
</script>

<svelte:head>
	<title>Organization | Svelte Boilerplate</title>
</svelte:head>

<div class="flex flex-col gap-6">
	{#if data.activeOrganization}
		<OrganizationHeader
			organization={data.activeOrganization}
			planKey={data.entitlements.planKey}
			status={data.entitlements.status}
			{canUpdate}
			{canViewMembers}
			onEditDetails={() => (activeTab = 'details')}
		/>

		<Tabs.Root bind:value={activeTab} class="gap-4">
			<Tabs.List variant="line" class="w-auto max-w-full justify-start overflow-x-auto">
				<Tabs.Trigger value="overview">Overview</Tabs.Trigger>
				<Tabs.Trigger value="details">Details</Tabs.Trigger>
				{#if canViewMembers}<Tabs.Trigger value="members">Members</Tabs.Trigger>{/if}
				{#if canViewBilling}<Tabs.Trigger value="billing">Billing</Tabs.Trigger>{/if}
				<Tabs.Trigger value="roles">Roles</Tabs.Trigger>
			</Tabs.List>

			<Tabs.Content value="overview">
				<OrganizationOverview
					organization={data.activeOrganization}
					planKey={data.entitlements.planKey}
					status={data.entitlements.status}
					isActive={data.entitlements.isActive}
					seats={data.entitlements.seats}
					memberCount={data.memberCount}
					{canViewBilling}
				/>
			</Tabs.Content>

			<Tabs.Content value="details">
				<OrganizationDetailsPanel form={data.updateForm} {canUpdate} />
			</Tabs.Content>

			{#if canViewMembers}
				<Tabs.Content value="members">
					<OrganizationMembersPanel memberCount={data.memberCount} />
				</Tabs.Content>
			{/if}

			{#if canViewBilling}
				<Tabs.Content value="billing">
					<OrganizationBillingPanel features={data.entitlements.features} />
				</Tabs.Content>
			{/if}

			<Tabs.Content value="roles">
				<OrganizationRolesTable summaries={data.roleSummaries} />
			</Tabs.Content>
		</Tabs.Root>
	{:else}
		<header class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold">Create an organization</h1>
			<p class="text-sm text-muted-foreground">
				Organizations scope members, projects, billing and notifications.
			</p>
		</header>
		<CreateOrganizationCard form={data.createForm} />
	{/if}
</div>
