<script lang="ts">
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { Button, type ButtonVariant } from '#lib/components/ui/button/index.js';
	import type { Snippet } from 'svelte';

	let {
		title,
		description,
		confirmLabel,
		triggerLabel = confirmLabel,
		action,
		fields,
		variant = 'destructive',
		toastMessage,
		open = $bindable(false),
		trigger = true,
		onSuccess
	}: {
		title: string;
		description: string;
		confirmLabel: string;
		triggerLabel?: string;
		action: string;
		fields?: Snippet;
		variant?: ButtonVariant;
		toastMessage?: string;
		/** Bind to open the dialog without rendering a trigger button. */
		open?: boolean;
		trigger?: boolean;
		/** Runs after a successful action and refresh. */
		onSuccess?: () => void;
	} = $props();
</script>

<AlertDialog.Root bind:open>
	{#if trigger}
		<AlertDialog.Trigger>
			{#snippet child({ props })}
				<Button {...props} {variant} size="sm" aria-label={triggerLabel}>{confirmLabel}</Button>
			{/snippet}
		</AlertDialog.Trigger>
	{/if}
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>{title}</AlertDialog.Title>
			<AlertDialog.Description>{description}</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<form
				method="POST"
				{action}
				use:enhanceWithToast={{
					message: toastMessage ?? `${confirmLabel} completed`,
					onSuccess
				}}
			>
				{@render fields?.()}
				<AlertDialog.Action type="submit" {variant}>{confirmLabel}</AlertDialog.Action>
			</form>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
