<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import type { Snippet } from 'svelte';

	let {
		children,
		pagination
	}: {
		children: Snippet;
		/** Rendered in the card footer, separated from the table by a border. */
		pagination?: Snippet;
	} = $props();
</script>

<Card.Root class="gap-0 py-0">
	<Card.Content class="p-0">
		{@render children()}
	</Card.Content>
	{#if pagination}
		<Card.Footer class="border-t px-4 py-3">
			<div class="w-full">
				{@render pagination()}
			</div>
		</Card.Footer>
	{/if}
</Card.Root>
