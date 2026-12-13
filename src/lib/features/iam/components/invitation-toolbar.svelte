<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { ALL_INVITATION_STATUS_FILTER, getInvitationStatusLabel } from '../invitation-utils.js';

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

<div class="flex flex-wrap items-center justify-between gap-3">
	<InputGroup.Root class="w-full sm:w-72">
		<InputGroup.Input
			value={search}
			oninput={(event) => onSearchChange(event.currentTarget.value)}
			placeholder="Search invitations..."
			aria-label="Search invitations"
		/>
		<InputGroup.Addon>
			<MagnifyingGlassIcon aria-hidden="true" />
		</InputGroup.Addon>
	</InputGroup.Root>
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
</div>
