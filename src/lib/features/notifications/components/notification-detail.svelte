<script lang="ts">
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import type { NotificationItem } from '#lib/types.ts';
	import {
		formatNotificationTime,
		getNotificationAudienceLabel,
		resolveNotificationHref
	} from '../notification-format.js';

	let {
		notification,
		canMarkRead = false
	}: { notification: NotificationItem; canMarkRead?: boolean } = $props();

	const href = $derived(resolveNotificationHref(notification.href));
</script>

<div class="flex h-full min-h-0 flex-col gap-4 p-4 md:p-6">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div class="flex min-w-0 flex-col gap-2">
			<div class="flex flex-wrap items-center gap-2">
				<h2 class="text-lg font-semibold break-words">{notification.title}</h2>
				{#if !notification.readAt}<Badge variant="secondary">Unread</Badge>{/if}
			</div>
			<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
				<Badge variant="outline">{getNotificationAudienceLabel(notification.audience)}</Badge>
				<time datetime={notification.createdAt}>
					{formatNotificationTime(notification.createdAt)}
				</time>
			</div>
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
	</div>
	<Separator />
	<p class="text-sm leading-6 whitespace-pre-wrap">{notification.body}</p>
	{#if href}
		<Button {href} variant="outline" class="self-start">Open related page</Button>
	{/if}
</div>
