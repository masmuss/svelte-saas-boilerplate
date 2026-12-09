<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import OrganizationForm from './organization-form.svelte';
	import type { CreateOrganizationFormInitial } from '../state/create-organization-form.svelte.js';

	let { form }: { form: CreateOrganizationFormInitial } = $props();
</script>

<Card.Root class="max-w-xl">
	<Card.Header>
		<Card.Title>New organization</Card.Title>
		<Card.Description>You will become the owner of the new organization.</Card.Description>
	</Card.Header>
	<Card.Content>
		<OrganizationForm {form} action="?/create" submitLabel="Create organization" />
	</Card.Content>
</Card.Root>
