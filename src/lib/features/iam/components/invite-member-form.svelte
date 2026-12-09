<script lang="ts">
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import FormFeedback from '#lib/components/form-feedback.svelte';
	import * as Select from '#lib/components/ui/select/index.js';
	import { cn } from '#lib/utils.js';
	import { untrack } from 'svelte';
	import type { Infer, SuperValidated } from 'sveltekit-superforms';
	import { organizationRoles, type InviteMemberSchema, type OrganizationRole } from '../schema.js';
	import { createInviteMemberForm } from '../state/invite-member-form.svelte.js';

	let {
		form: initialForm,
		class: className,
		onSuccess
	}: {
		form: SuperValidated<Infer<InviteMemberSchema>>;
		class?: string;
		onSuccess?: () => void;
	} = $props();

	const form = untrack(() => createInviteMemberForm(initialForm, onSuccess));
	const { form: formData, enhance, message, submitting } = form;
</script>

<form method="POST" action="?/invite" use:enhance class={cn('flex flex-col gap-4', className)}>
	<Field.Group>
		<Form.Field {form} name="email">
			<Form.Control>
				{#snippet children({ props })}
					<Form.Label>Email</Form.Label>
					<Input
						{...props}
						bind:value={$formData.email}
						type="email"
						inputmode="email"
						autocomplete="email"
						placeholder="teammate@example.com"
					/>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
		<Form.Field {form} name="role">
			<Form.Control>
				{#snippet children({ props })}
					<Form.Label>Role</Form.Label>
					<Select.Root
						type="single"
						value={$formData.role}
						onValueChange={(value) => {
							if (value) $formData.role = value as OrganizationRole;
						}}
					>
						<Select.Trigger {...props} class="w-full">
							<Select.Value placeholder="Select a role" />
						</Select.Trigger>
						<Select.Content>
							<Select.Group>
								{#each organizationRoles as role (role)}
									<Select.Item value={role}>{role}</Select.Item>
								{/each}
							</Select.Group>
						</Select.Content>
					</Select.Root>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
		<FormFeedback message={$message} />
		<Form.Button type="submit" disabled={$submitting}>
			{#if $submitting}
				<Spinner data-icon="inline-start" />
				Sending...
			{:else}
				Send invitation
			{/if}
		</Form.Button>
	</Field.Group>
</form>
