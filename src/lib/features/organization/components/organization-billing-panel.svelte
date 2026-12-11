<script lang="ts">
	import { resolve } from '$app/paths';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { humanizePermission } from '../organization-format.js';

	let { features }: { features: Record<string, boolean> } = $props();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Plan and entitlements</Card.Title>
		<Card.Description>Current plan, features and limits.</Card.Description>
	</Card.Header>
	<Card.Content class="flex flex-col gap-4">
		<div class="flex flex-wrap gap-2">
			{#each Object.entries(features) as [feature, enabled] (feature)}
				<Badge variant={enabled ? 'secondary' : 'outline'}>
					{humanizePermission(feature)}: {enabled ? 'included' : 'locked'}
				</Badge>
			{/each}
		</div>
		<Button href={resolve('/dashboard/billing')} variant="outline" class="self-start">
			View billing details
		</Button>
	</Card.Content>
</Card.Root>
