<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import type { NotificationItem } from '#lib/types.ts';
	import BellIcon from 'phosphor-svelte/lib/Bell';

	let {
		notifications,
		canMarkRead = false
	}: { notifications: NotificationItem[]; canMarkRead?: boolean } = $props();

	function resolvedHref(href: string | null): string | null {
		if (!href) return null;
		return href.startsWith('http') ? href : (resolve as (route: string) => string)(href);
	}
</script>

{#if notifications.length === 0}
	<Empty.Root class="rounded-xl border bg-card py-10">
		<Empty.Header>
			<Empty.Media variant="icon">
				<BellIcon aria-hidden="true" />
			</Empty.Media>
			<Empty.Title>No notifications</Empty.Title>
			<Empty.Description
				>You are all caught up. New notifications will appear here.</Empty.Description
			>
		</Empty.Header>
	</Empty.Root>
{:else}
	<div class="flex flex-col gap-3">
		{#each notifications as notification (notification.id)}
			{@const href = resolvedHref(notification.href)}
			<Card.Root>
				<Card.Header class="flex flex-col items-start justify-between gap-3 sm:flex-row">
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<Card.Title class="text-base break-words">{notification.title}</Card.Title>
						<Card.Description>{notification.body}</Card.Description>
						<div class="flex flex-wrap items-center gap-2 pt-1">
							<Badge variant="outline">{notification.audience}</Badge>
							<span class="text-xs text-muted-foreground">
								{new Date(notification.createdAt).toLocaleString()}
							</span>
							{#if notification.readAt}
								<Badge variant="secondary">read</Badge>
							{/if}
						</div>
						{#if href}
							<Button
								{href}
								variant="link"
								size="sm"
								class="px-0"
								aria-label={`Open notification: ${notification.title}`}
							>
								Open
							</Button>
						{/if}
					</div>
					{#if !notification.readAt && canMarkRead}
						<form method="POST" action="?/read" use:enhanceWithToast={'Marked as read'}>
							<input type="hidden" name="id" value={notification.id} />
							<Button
								type="submit"
								size="sm"
								variant="outline"
								aria-label={`Mark ${notification.title} as read`}
							>
								Mark read
							</Button>
						</form>
					{/if}
				</Card.Header>
			</Card.Root>
		{/each}
	</div>
{/if}
