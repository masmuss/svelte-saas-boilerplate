<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import OrganizationForm from './organization-form.svelte';
	import type { CreateOrganizationFormInitial } from '../state/create-organization-form.svelte.js';

	let { form, canUpdate }: { form: CreateOrganizationFormInitial; canUpdate: boolean } = $props();
</script>

<Card.Root class="max-w-2xl">
	<Card.Header>
		<Card.Title>Details</Card.Title>
		<Card.Description>Update the organization name and slug.</Card.Description>
	</Card.Header>
	<Card.Content>
		{#if canUpdate}
			<OrganizationForm {form} action="?/update" submitLabel="Save organization" />
		{:else}
			<p class="text-sm text-muted-foreground">Your role cannot change organization details.</p>
		{/if}
	</Card.Content>
</Card.Root>
