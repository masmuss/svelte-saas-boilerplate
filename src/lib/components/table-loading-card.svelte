<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';

	let { label }: { label: string } = $props();
</script>

<Card.Root>
	<Card.Content class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
		<span class="sr-only">Loading {label}</span>
		<Skeleton class="h-24 w-full" />
		<Skeleton class="h-24 w-full" />
	</Card.Content>
</Card.Root>
