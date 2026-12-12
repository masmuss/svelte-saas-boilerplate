<script lang="ts">
	import { cn } from '#lib/utils.js';
	import * as Item from '#lib/components/ui/item/index.js';
	import type { NotificationItem } from '#lib/types.ts';
	import BellIcon from 'phosphor-svelte/lib/BellIcon';
	import { formatNotificationTime } from '../notification-format.js';

	let {
		notification,
		selected,
		onSelect
	}: {
		notification: NotificationItem;
		selected: boolean;
		onSelect: (id: string) => void;
	} = $props();
</script>

<Item.Root
	variant="muted"
	size="sm"
	class={cn('w-full rounded-md px-3 py-3', selected && 'bg-accent text-accent-foreground')}
>
	{#snippet child({ props })}
		<button
			{...props}
			type="button"
			onclick={() => onSelect(notification.id)}
			aria-pressed={selected}
		>
			<Item.Media variant="icon">
				<BellIcon aria-hidden="true" />
			</Item.Media>
			<Item.Content class="min-w-0">
				<Item.Title class="truncate">{notification.title}</Item.Title>
				<Item.Description class="line-clamp-2">{notification.body}</Item.Description>
				<Item.Description class="text-xs">
					{formatNotificationTime(notification.createdAt)}
				</Item.Description>
			</Item.Content>
			{#if !notification.readAt}
				<Item.Actions>
					<span class="size-2 rounded-full bg-primary" aria-label="Unread"></span>
				</Item.Actions>
			{/if}
		</button>
	{/snippet}
</Item.Root>
