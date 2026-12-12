<script lang="ts">
	import { resolve } from '$app/paths';
	import type { RouteId } from '$app/types';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { hasPermission } from '#lib/permissions.ts';
	import BellIcon from 'phosphor-svelte/lib/BellIcon';
	import BoundingBoxIcon from 'phosphor-svelte/lib/BoundingBoxIcon';
	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';
	import GearSixIcon from 'phosphor-svelte/lib/GearSixIcon';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';
	import type { Component } from 'svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const activeOrganization = $derived(
		data.organizations.find((organization) => organization.id === data.activeOrganizationId) ?? null
	);

	const quickLinks = $derived(
		(
			[
				{
					label: 'Projects',
					href: '/dashboard/projects',
					icon: BoundingBoxIcon,
					allowed: hasPermission(data.permissions, 'project:read')
				},
				{
					label: 'Members',
					href: '/dashboard/members',
					icon: UsersThreeIcon,
					allowed: hasPermission(data.permissions, 'ac:read')
				},
				{
					label: 'Billing',
					href: '/dashboard/billing',
					icon: CreditCardIcon,
					allowed: hasPermission(data.permissions, 'billing:read')
				},
				{
					label: 'Notifications',
					href: '/dashboard/notifications',
					icon: BellIcon,
					allowed: hasPermission(data.permissions, 'notification:read')
				},
				{
					label: 'Organization',
					href: '/dashboard/organization',
					icon: GearSixIcon,
					allowed: hasPermission(data.permissions, 'organization:update')
				}
			] satisfies { label: string; href: RouteId; icon: Component; allowed: boolean }[]
		).filter((item) => item.allowed)
	);
</script>

<svelte:head>
	<title>Dashboard | Svelte Boilerplate</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<header class="flex flex-col gap-1">
		<h1 class="text-2xl font-bold">Overview</h1>
		<p class="text-sm text-muted-foreground">Welcome back, {data.user.name}.</p>
	</header>

	{#if !activeOrganization}
		<Alert.Root>
			<Alert.Title>Choose an organization</Alert.Title>
			<Alert.Description>
				Select an organization from the sidebar to load its workspace and permissions.
			</Alert.Description>
		</Alert.Root>
		{#if data.organizations.length === 0}
			<Button href={resolve('/dashboard/organization')} class="self-start"
				>Create organization</Button
			>
		{/if}
	{:else}
		<Card.Root>
			<Card.Header>
				<Card.Title>{activeOrganization.name}</Card.Title>
				<Card.Description>
					Your active workspace. Plan: {data.entitlements.planKey ?? 'Free'}.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				{#if quickLinks.length > 0}
					<div class="flex flex-wrap gap-3">
						{#each quickLinks as item (item.href)}
							<Button href={resolve(item.href)} variant="outline">
								<item.icon data-icon="inline-start" aria-hidden="true" />
								{item.label}
							</Button>
						{/each}
					</div>
				{:else}
					<p class="text-sm text-muted-foreground">
						Your role does not include access to organization sections yet.
					</p>
				{/if}
			</Card.Content>
		</Card.Root>
	{/if}
</div>
