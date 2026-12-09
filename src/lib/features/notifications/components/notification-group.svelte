<script lang="ts">
	import type { NotificationItem } from '#lib/types.ts';
	import type { NotificationGroupLabel } from '../notification-format.js';
	import NotificationItemRow from './notification-item.svelte';

	let {
		label,
		items,
		selectedId,
		onSelect
	}: {
		label: NotificationGroupLabel;
		items: NotificationItem[];
		selectedId: string | null;
		onSelect: (id: string) => void;
	} = $props();
</script>

<section class="flex flex-col gap-1.5 px-2 pt-4">
	<h3 class="px-3 text-xs font-medium text-muted-foreground">{label} ({items.length})</h3>
	{#each items as notification (notification.id)}
		<NotificationItemRow {notification} selected={selectedId === notification.id} {onSelect} />
	{/each}
</section>
