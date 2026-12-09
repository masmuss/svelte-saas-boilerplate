<script lang="ts">
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { ScrollArea } from '#lib/components/ui/scroll-area/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import type { NotificationItem } from '#lib/types.ts';
	import {
		countUnreadNotifications,
		filterNotifications,
		groupNotifications,
		type NotificationFilter
	} from '../notification-format.js';
	import NotificationDetail from './notification-detail.svelte';
	import NotificationEmptyState from './notification-empty-state.svelte';
	import NotificationGroup from './notification-group.svelte';
	import NotificationToolbar from './notification-toolbar.svelte';

	let {
		notifications,
		canMarkRead = false
	}: { notifications: NotificationItem[]; canMarkRead?: boolean } = $props();

	const isMobile = new IsMobile();
	let search = $state('');
	let filter = $state<NotificationFilter>('all');
	let selectedId = $state<string | null>(null);
	let mobileDetailOpen = $state(false);

	const unreadCount = $derived(countUnreadNotifications(notifications));
	const filteredNotifications = $derived(
		filterNotifications(notifications, { filter, query: search })
	);
	const groupedNotifications = $derived(groupNotifications(filteredNotifications));
	const selected = $derived(
		notifications.find((notification) => notification.id === selectedId) ??
			filteredNotifications[0] ??
			null
	);

	function selectNotification(id: string) {
		selectedId = id;
		if (isMobile.current) mobileDetailOpen = true;
	}
</script>

<Card.Root class="overflow-hidden py-0">
	<Card.Content class="p-0">
		<div class="flex min-h-[560px] flex-col md:flex-row">
			<div class="flex w-full flex-col border-b md:w-96 md:shrink-0 md:border-e md:border-b-0">
				<NotificationToolbar
					{search}
					{filter}
					{unreadCount}
					total={notifications.length}
					onSearchChange={(value) => (search = value)}
					onFilterChange={(value) => (filter = value)}
				/>
				<ScrollArea class="h-[420px] md:h-[560px]">
					{#if filteredNotifications.length === 0}
						<NotificationEmptyState
							title="No notifications"
							description={notifications.length === 0
								? 'New notifications will appear here.'
								: 'Try another search or filter.'}
						/>
					{:else}
						{#each groupedNotifications as group (group.label)}
							<NotificationGroup
								label={group.label}
								items={group.items}
								{selectedId}
								onSelect={selectNotification}
							/>
						{/each}
					{/if}
				</ScrollArea>
			</div>

			<div class="hidden min-w-0 flex-1 md:block">
				{#if selected}
					<NotificationDetail notification={selected} {canMarkRead} />
				{:else}
					<NotificationEmptyState
						title="Select a notification"
						description="Choose a notification to view its details."
					/>
				{/if}
			</div>
		</div>
	</Card.Content>
</Card.Root>

<Sheet.Root bind:open={mobileDetailOpen}>
	<Sheet.Content class="w-full sm:max-w-lg">
		<Sheet.Header>
			<Sheet.Title>Notification details</Sheet.Title>
			<Sheet.Description>View the notification and its available actions.</Sheet.Description>
		</Sheet.Header>
		{#if selected}
			<NotificationDetail notification={selected} {canMarkRead} />
		{/if}
	</Sheet.Content>
</Sheet.Root>
