<script lang="ts">
	import { resolve } from '$app/paths';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { notifyCopied, notifyError } from '#lib/features/feedback/toast.js';
	import type {
		InviteMemberFormInitial,
		SentInvitation
	} from '../state/invite-member-form.svelte.js';
	import InviteMemberForm from './invite-member-form.svelte';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';

	let { form, atCapacity = false }: { form: InviteMemberFormInitial; atCapacity?: boolean } =
		$props();

	let open = $state(false);
	let sent = $state<SentInvitation | null>(null);

	function handleOpenChange(next: boolean) {
		open = next;
		if (!next) sent = null;
	}

	async function copyInviteLink() {
		if (!sent) return;
		try {
			const path = resolve('/accept-invitation/[id]', { id: sent.id });
			await navigator.clipboard.writeText(`${window.location.origin}${path}`);
			notifyCopied('Invitation link copied');
		} catch {
			notifyError('Could not copy the invitation link');
		}
	}
</script>

<Dialog.Root {open} onOpenChange={handleOpenChange}>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				disabled={atCapacity}
				title={atCapacity ? 'All seats are in use' : undefined}
			>
				<UsersThreeIcon /> Invite member
			</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content class="sm:max-w-lg">
		{#if sent}
			<Dialog.Header>
				<Dialog.Title>Invitation sent</Dialog.Title>
				<Dialog.Description>
					An invitation email was sent to {sent.email}.
				</Dialog.Description>
			</Dialog.Header>
			<Button variant="outline" onclick={copyInviteLink}>
				<CopyIcon data-icon="inline-start" aria-hidden="true" />
				Copy invite link
			</Button>
			<Dialog.Footer>
				<Button
					variant="secondary"
					onclick={() => {
						open = false;
						sent = null;
					}}
				>
					Done
				</Button>
			</Dialog.Footer>
		{:else}
			<Dialog.Header>
				<Dialog.Title>Invite a member</Dialog.Title>
				<Dialog.Description>Send an email invitation to join this organization.</Dialog.Description>
			</Dialog.Header>
			<InviteMemberForm
				{form}
				onSuccess={(invitation) => (sent = invitation)}
				onCancel={() => (open = false)}
			/>
		{/if}
	</Dialog.Content>
</Dialog.Root>
