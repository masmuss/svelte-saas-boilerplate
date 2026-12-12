<script lang="ts">
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { ALL_ROLES_FILTER } from '../member-utils.js';
	import { organizationRoles } from '../schema.js';

	let {
		search,
		role,
		onSearchChange,
		onRoleChange
	}: {
		search: string;
		role: string;
		onSearchChange: (value: string) => void;
		onRoleChange: (value: string) => void;
	} = $props();
</script>

<div class="flex flex-wrap items-center justify-between gap-3">
	<InputGroup.Root class="w-full sm:w-72">
		<InputGroup.Input
			value={search}
			oninput={(event) => onSearchChange(event.currentTarget.value)}
			placeholder="Search members..."
			aria-label="Search members"
		/>
		<InputGroup.Addon>
			<MagnifyingGlassIcon aria-hidden="true" />
		</InputGroup.Addon>
	</InputGroup.Root>
	<Select.Root
		type="single"
		value={role}
		onValueChange={(value) => {
			if (value) onRoleChange(value);
		}}
	>
		<Select.Trigger class="w-40" aria-label="Filter by role">
			<span class="text-muted-foreground">Role:</span>
			<Select.Value />
		</Select.Trigger>
		<Select.Content>
			<Select.Group>
				<Select.Item value={ALL_ROLES_FILTER} label="All">All</Select.Item>
				{#each organizationRoles as option (option)}
					<Select.Item value={option} label={option}>{option}</Select.Item>
				{/each}
			</Select.Group>
		</Select.Content>
	</Select.Root>
</div>
