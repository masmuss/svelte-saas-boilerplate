<script lang="ts">
	import ConfirmAction from '#lib/components/confirm-action.svelte';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import { untrack } from 'svelte';
	import { organizationRoles } from '../schema.js';

	let { member }: { member: MemberItem } = $props();

	let selectedRole = $state(
		untrack(() => (organizationRoles.includes(member.role as never) ? member.role : ''))
	);
</script>

<div class="flex flex-wrap items-center justify-end gap-2">
	<form
		method="POST"
		action="?/role"
		class="flex items-center gap-2"
		use:enhanceWithToast={'Role updated'}
	>
		<input type="hidden" name="memberId" value={member.id} />
		<input type="hidden" name="role" value={selectedRole} />
		<Select.Root
			type="single"
			value={selectedRole}
			onValueChange={(value) => {
				selectedRole = value;
			}}
		>
			<Select.Trigger class="w-32" aria-label={`Role for ${member.name}`}>
				<Select.Value placeholder="Multiple roles" />
			</Select.Trigger>
			<Select.Content>
				<Select.Group>
					{#each organizationRoles as role (role)}
						<Select.Item value={role}>{role}</Select.Item>
					{/each}
				</Select.Group>
			</Select.Content>
		</Select.Root>
		<Button
			type="submit"
			size="sm"
			variant="outline"
			disabled={!selectedRole || selectedRole === member.role}
			aria-label={`Update role for ${member.name}`}
		>
			Update
		</Button>
	</form>
	<ConfirmAction
		title="Remove member?"
		description={`${member.name} will lose access to this organization.`}
		confirmLabel="Remove"
		triggerLabel={`Remove ${member.name}`}
		action="?/remove"
		toastMessage="Member removed"
	>
		{#snippet fields()}
			<input type="hidden" name="memberId" value={member.id} />
		{/snippet}
	</ConfirmAction>
</div>
