<script lang="ts">
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import FormFeedback from '#lib/components/form-feedback.svelte';
	import * as Select from '#lib/components/ui/select/index.js';
	import { cn } from '#lib/utils.js';
	import { untrack } from 'svelte';
	import type { Infer, SuperValidated } from 'sveltekit-superforms';
	import { organizationRoles, type InviteMemberSchema, type OrganizationRole } from '../schema.js';
	import {
		createInviteMemberForm,
		type SentInvitation
	} from '../state/invite-member-form.svelte.js';

	let {
		form: initialForm,
		class: className,
		onSuccess,
		onCancel
	}: {
		form: SuperValidated<Infer<InviteMemberSchema>>;
		class?: string;
		onSuccess?: (invitation: SentInvitation) => void;
		onCancel?: () => void;
	} = $props();

	const form = untrack(() => createInviteMemberForm(initialForm, onSuccess));
	const { form: formData, enhance, message, submitting } = form;

	const roleDescriptions: Record<OrganizationRole, string> = {
		owner: 'Full control of the organization, including billing and managing other owners.',
		admin: 'Manage members, invitations, projects, and settings. Billing is read-only.',
		member: 'Work on projects and read notifications. Cannot manage people.',
		support: 'Read-only access to notifications and platform concerns.'
	};
</script>

<form method="POST" action="?/invite" use:enhance class={cn(className)}>
	<Field.Group class="gap-4">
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
									<Select.Item value={role} label={role}>{role}</Select.Item>
								{/each}
							</Select.Group>
						</Select.Content>
					</Select.Root>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
			<Field.Description>{roleDescriptions[$formData.role] ?? ''}</Field.Description>
		</Form.Field>
		<FormFeedback message={$message} />
	</Field.Group>
	<div class="flex flex-col-reverse gap-2 mt-4 sm:flex-row sm:justify-end">
		{#if onCancel}
			<Button type="button" variant="outline" onclick={onCancel} disabled={$submitting}>
				Cancel
			</Button>
		{/if}
		<Form.Button type="submit" disabled={$submitting}>
			{#if $submitting}
				<Spinner data-icon="inline-start" />
				Sending...
			{:else}
				Send invitation
			{/if}
		</Form.Button>
	</div>
</form>
