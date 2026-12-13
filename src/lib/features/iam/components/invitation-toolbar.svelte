<script lang="ts">
	import * as Select from '#lib/components/ui/select/index.js';
	import { ALL_INVITATION_STATUS_FILTER, getInvitationStatusLabel } from '../invitation-utils.js';
	import TableToolbar from './table-toolbar.svelte';

	let {
		search,
		status,
		statuses,
		onSearchChange,
		onStatusChange
	}: {
		search: string;
		status: string;
		statuses: string[];
		onSearchChange: (value: string) => void;
		onStatusChange: (value: string) => void;
	} = $props();
</script>

<TableToolbar
	{search}
	{onSearchChange}
	placeholder="Search invitations..."
	ariaLabel="Search invitations"
>
	<Select.Root
		type="single"
		value={status}
		onValueChange={(value) => {
			if (value) onStatusChange(value);
		}}
	>
		<Select.Trigger class="w-44" aria-label="Filter by status">
			<span class="text-muted-foreground">Status:</span>
			<Select.Value />
		</Select.Trigger>
		<Select.Content>
			<Select.Group>
				<Select.Item value={ALL_INVITATION_STATUS_FILTER} label="All">All</Select.Item>
				{#each statuses as option (option)}
					<Select.Item value={option} label={getInvitationStatusLabel(option)}>
						{getInvitationStatusLabel(option)}
					</Select.Item>
				{/each}
			</Select.Group>
		</Select.Content>
	</Select.Root>
</TableToolbar>
