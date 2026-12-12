<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import type { NotificationFilter } from '../notification-format.js';

	let {
		search,
		filter,
		total,
		unreadCount,
		onSearchChange,
		onFilterChange
	}: {
		search: string;
		filter: NotificationFilter;
		total: number;
		unreadCount: number;
		onSearchChange: (value: string) => void;
		onFilterChange: (value: NotificationFilter) => void;
	} = $props();
</script>

<div class="flex flex-col gap-3 border-b p-4">
	<InputGroup.Root>
		<InputGroup.Input
			value={search}
			oninput={(event) => onSearchChange(event.currentTarget.value)}
			placeholder="Search notifications..."
			aria-label="Search notifications"
		/>
		<InputGroup.Addon>
			<MagnifyingGlassIcon aria-hidden="true" />
		</InputGroup.Addon>
	</InputGroup.Root>
	<Tabs.Root
		value={filter}
		class="gap-0"
		onValueChange={(value) => {
			if (value === 'all' || value === 'unread') onFilterChange(value);
		}}
	>
		<Tabs.List class="w-full">
			<Tabs.Trigger value="all" class="flex-1">All ({total})</Tabs.Trigger>
			<Tabs.Trigger value="unread" class="flex-1">Unread ({unreadCount})</Tabs.Trigger>
		</Tabs.List>
	</Tabs.Root>
</div>
