<script lang="ts">
	import { resolve } from '$app/paths';
	import ConfirmAction from '#lib/components/confirm-action.svelte';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { notifyCopied, notifyError } from '#lib/features/feedback/toast.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import type { InvitationItem } from '#lib/types.ts';
	import ArrowClockwiseIcon from 'phosphor-svelte/lib/ArrowClockwiseIcon';
	import CopyIcon from 'phosphor-svelte/lib/CopyIcon';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import XCircleIcon from 'phosphor-svelte/lib/XCircleIcon';
	import { canCancelInvitation, canCopyInvitationLink } from '../invitation-utils.js';

	let {
		invitation,
		canResend = false,
		canCancel = false
	}: { invitation: InvitationItem; canResend?: boolean; canCancel?: boolean } = $props();

	let cancelOpen = $state(false);

	const copyable = $derived(canCopyInvitationLink(invitation.status));
	const cancellable = $derived(canCancel && canCancelInvitation(invitation.status));
	const hasActions = $derived(copyable || canResend || cancellable);

	async function copyInviteLink() {
		try {
			const path = resolve('/accept-invitation/[id]', { id: invitation.id });
			await navigator.clipboard.writeText(`${window.location.origin}${path}`);
			notifyCopied('Invitation link copied');
		} catch {
			notifyError('Could not copy the invitation link');
		}
	}
</script>

{#if hasActions}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button
					{...props}
					variant="ghost"
					size="icon-sm"
					aria-label={`Actions for invitation to ${invitation.email}`}
				>
					<DotsThreeIcon aria-hidden="true" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="min-w-48">
			<DropdownMenu.Label>Invitation for {invitation.email}</DropdownMenu.Label>
			{#if copyable}
				<DropdownMenu.Item onclick={copyInviteLink}>
					<CopyIcon aria-hidden="true" />
					Copy invite link
				</DropdownMenu.Item>
			{/if}
			{#if canResend}
				<DropdownMenu.Item>
					{#snippet child({ props })}
						<form method="POST" action="?/resend" use:enhanceWithToast={'Invitation resent'}>
							<input type="hidden" name="email" value={invitation.email} />
							<input type="hidden" name="role" value={invitation.role} />
							<button {...props} type="submit" class="w-full text-start">
								<ArrowClockwiseIcon aria-hidden="true" />
								Resend invitation
							</button>
						</form>
					{/snippet}
				</DropdownMenu.Item>
			{/if}
			{#if cancellable}
				<DropdownMenu.Separator />
				<DropdownMenu.Item variant="destructive" onclick={() => (cancelOpen = true)}>
					<XCircleIcon aria-hidden="true" />
					Cancel invitation
				</DropdownMenu.Item>
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	{#if cancellable}
		<ConfirmAction
			bind:open={cancelOpen}
			trigger={false}
			title="Cancel invitation?"
			description={`${invitation.email} will no longer be able to join with this link.`}
			confirmLabel="Cancel invite"
			action="?/cancel"
			toastMessage="Invitation cancelled"
		>
			{#snippet fields()}
				<input type="hidden" name="invitationId" value={invitation.id} />
			{/snippet}
		</ConfirmAction>
	{/if}
{/if}
