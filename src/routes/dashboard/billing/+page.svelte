<script lang="ts">
	import { navigating } from '$app/state';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { BillingOverview, UsageHistory } from '#lib/features/billing/index.js';
	import { hasPermission } from '#lib/permissions.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const allowed = $derived(hasPermission(data.permissions, 'billing:read'));
	const loading = $derived(navigating?.to?.route.id === '/dashboard/billing');
</script>

<svelte:head>
	<title>Billing | Svelte Boilerplate</title>
</svelte:head>

{#if !allowed}
	<PermissionDenied
		title="Billing unavailable"
		description="Your role cannot view billing information for this organization."
	/>
{:else}
	<div class="flex flex-col gap-6">
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold">Billing</h1>
			<p class="text-sm text-muted-foreground">
				Plan, seats and feature entitlements for the active organization.
			</p>
		</div>
		<Alert.Root>
			<Alert.Title>Checkout is not connected</Alert.Title>
			<Alert.Description>
				This screen shows the current plan and usage. Payment provider integration is not available
				yet.
			</Alert.Description>
		</Alert.Root>
		{#if loading}
			<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
				<span class="sr-only">Loading billing</span>
				<Skeleton class="h-40 w-full" />
				<Skeleton class="h-24 w-full" />
			</div>
		{:else}
			<BillingOverview entitlements={data.entitlements} />
			<UsageHistory records={data.usage} />
		{/if}
	</div>
{/if}
