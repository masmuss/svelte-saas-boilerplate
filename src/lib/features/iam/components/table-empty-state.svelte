<script lang="ts">
	import * as Empty from '#lib/components/ui/empty/index.js';
	import type { Snippet } from 'svelte';

	let { title, description, icon }: { title: string; description: string; icon?: Snippet } =
		$props();
</script>

<Empty.Root class="rounded-xl border bg-card py-10">
	<Empty.Header>
		{#if icon}
			<Empty.Media variant="icon">
				{@render icon()}
			</Empty.Media>
		{/if}
		<Empty.Title>{title}</Empty.Title>
		<Empty.Description>{description}</Empty.Description>
	</Empty.Header>
</Empty.Root>
