<script lang="ts">
	import * as Alert from '#lib/components/ui/alert/index.js';

	let { title, description }: { title: string; description: string } = $props();
</script>

<div class="flex flex-col gap-3">
	<h1 class="text-2xl font-bold">Access denied</h1>
	<Alert.Root variant="destructive">
		<Alert.Title>{title}</Alert.Title>
		<Alert.Description>{description}</Alert.Description>
	</Alert.Root>
</div>
