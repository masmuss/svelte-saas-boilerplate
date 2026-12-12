<script lang="ts">
	import * as Empty from '#lib/components/ui/empty/index.js';
	import BellIcon from 'phosphor-svelte/lib/BellIcon';

	let { title, description }: { title: string; description: string } = $props();
</script>

<Empty.Root class="h-full min-h-80 px-6 py-10">
	<Empty.Header>
		<Empty.Media variant="icon"><BellIcon aria-hidden="true" /></Empty.Media>
		<Empty.Title>{title}</Empty.Title>
		<Empty.Description>{description}</Empty.Description>
	</Empty.Header>
</Empty.Root>
