<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import type { InviteMemberFormInitial } from '../state/invite-member-form.svelte.js';
	import InviteMemberForm from './invite-member-form.svelte';

	let { form, onSuccess }: { form: InviteMemberFormInitial; onSuccess?: () => void } = $props();

	let open = $state(false);

	function handleSuccess() {
		open = false;
		onSuccess?.();
	}
</script>

<Sheet.Root bind:open>
	<Sheet.Trigger>
		{#snippet child({ props })}
			<Button {...props}>Invite member</Button>
		{/snippet}
	</Sheet.Trigger>
	<Sheet.Content class="w-full sm:max-w-lg">
		<Sheet.Header>
			<Sheet.Title>Invite a member</Sheet.Title>
			<Sheet.Description>Send an email invitation to join this organization.</Sheet.Description>
		</Sheet.Header>
		<InviteMemberForm {form} onSuccess={handleSuccess} />
	</Sheet.Content>
</Sheet.Root>
