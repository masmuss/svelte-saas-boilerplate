<script lang="ts">
	import { navigating } from '$app/state';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { NotificationInbox } from '#lib/features/notifications/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const loading = $derived(navigating?.to?.route.id === '/dashboard/notifications');
</script>

<svelte:head>
	<title>Notifications | Svelte Boilerplate</title>
</svelte:head>

{#if !data.allowed}
	<PermissionDenied
		title="Notifications unavailable"
		description="Your role cannot view notifications."
	/>
{:else}
	<div class="flex flex-col gap-6">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-col gap-1">
				<h1 class="text-2xl font-bold">Notifications</h1>
				<p class="text-sm text-muted-foreground">
					{data.unreadCount} unread of {data.notifications.length} shown.
				</p>
			</div>
			{#if data.unreadCount > 0}
				<form method="POST" action="?/readAll" use:enhanceWithToast={'All notifications read'}>
					<Button type="submit" variant="outline">Mark all read</Button>
				</form>
			{/if}
		</div>
		{#if loading}
			<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
				<span class="sr-only">Loading notifications</span>
				<Skeleton class="h-24 w-full" />
				<Skeleton class="h-24 w-full" />
			</div>
		{:else}
			<NotificationInbox notifications={data.notifications} canMarkRead />
		{/if}
	</div>
{/if}
