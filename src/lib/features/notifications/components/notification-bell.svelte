<script lang="ts">
	import { resolve } from '$app/paths';
	import BellIcon from 'phosphor-svelte/lib/BellIcon';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import type { NotificationItem } from '#lib/types.ts';
	import {
		formatNotificationTime,
		formatUnreadBadge,
		resolveNotificationHref
	} from '../notification-format.js';

	let { unreadCount, notifications }: { unreadCount: number; notifications: NotificationItem[] } =
		$props();

	const badge = $derived(formatUnreadBadge(unreadCount));
	const inboxHref = resolve('/dashboard/notifications');
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="icon"
				class="relative"
				aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
			>
				<BellIcon aria-hidden="true" />
				{#if badge}
					<Badge
						aria-hidden="true"
						class="absolute -inset-e-0.5 -top-0.5 h-4 min-w-4 rounded-full px-1 text-[10px] leading-none"
					>
						{badge}
					</Badge>
				{/if}
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="min-w-80">
		<DropdownMenu.Label class="flex items-center justify-between gap-2">
			<span>Notifications</span>
			{#if unreadCount > 0}
				<span class="text-xs font-normal text-muted-foreground">{unreadCount} unread</span>
			{/if}
		</DropdownMenu.Label>
		<DropdownMenu.Separator />
		{#if notifications.length === 0}
			<p class="px-2 py-6 text-center text-sm text-muted-foreground">You're all caught up.</p>
		{:else}
			{#each notifications as notification (notification.id)}
				<DropdownMenu.Item class="p-0">
					{#snippet child({ props })}
						<Button
							{...props}
							href={resolveNotificationHref(notification.href) ?? inboxHref}
							variant="ghost"
							class="h-auto w-full justify-start gap-2 px-2 py-1.5 font-normal whitespace-normal"
						>
							<div class="flex min-w-0 flex-col items-start gap-0.5 text-start">
								<span class="flex w-full items-center gap-2 font-medium">
									<span class="truncate">{notification.title}</span>
									{#if !notification.readAt}
										<span class="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
										<span class="sr-only">Unread</span>
									{/if}
								</span>
								<span class="line-clamp-2 text-xs text-muted-foreground">
									{notification.body}
								</span>
								<span class="text-xs text-muted-foreground">
									{formatNotificationTime(notification.createdAt)}
								</span>
							</div>
						</Button>
					{/snippet}
				</DropdownMenu.Item>
			{/each}
		{/if}
		<DropdownMenu.Separator />
		<DropdownMenu.Item>
			{#snippet child({ props })}
				<Button {...props} href={inboxHref} variant="ghost" size="sm">
					View all notifications
				</Button>
			{/snippet}
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>
