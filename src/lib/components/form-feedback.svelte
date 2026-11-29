<script lang="ts">
	import { page } from '$app/state';
	import * as Field from '#lib/components/ui/field/index.js';

	let { message }: { message: string | null } = $props();

	const isError = $derived(page.status >= 400);
</script>

{#if message}
	<Field.Field>
		{#if isError}
			<Field.Error>{message}</Field.Error>
		{:else}
			<Field.Description role="status">{message}</Field.Description>
		{/if}
	</Field.Field>
{/if}
