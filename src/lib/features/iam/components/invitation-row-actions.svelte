<script lang="ts">
	import ConfirmAction from '#lib/components/confirm-action.svelte';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { InvitationItem } from '#lib/types.ts';

	let {
		invitation,
		canResend = false,
		canCancel = false
	}: { invitation: InvitationItem; canResend?: boolean; canCancel?: boolean } = $props();
</script>

<div class="flex flex-wrap items-center justify-end gap-2">
	{#if canResend}
		<form method="POST" action="?/resend" use:enhanceWithToast={'Invitation resent'}>
			<input type="hidden" name="email" value={invitation.email} />
			<input type="hidden" name="role" value={invitation.role} />
			<Button
				type="submit"
				size="sm"
				variant="ghost"
				aria-label={`Resend invitation to ${invitation.email}`}
			>
				Resend
			</Button>
		</form>
	{/if}
	{#if canCancel}
		<ConfirmAction
			title="Cancel invitation?"
			description={`${invitation.email} will no longer be able to join with this link.`}
			confirmLabel="Cancel invite"
			triggerLabel={`Cancel invitation for ${invitation.email}`}
			action="?/cancel"
			toastMessage="Invitation cancelled"
		>
			{#snippet fields()}
				<input type="hidden" name="invitationId" value={invitation.id} />
			{/snippet}
		</ConfirmAction>
	{/if}
</div>
