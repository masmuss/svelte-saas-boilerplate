<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';

	let { memberCount }: { memberCount: number | null } = $props();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Members</Card.Title>
		<Card.Description>
			{memberCount === null
				? 'Your role does not include permission to view member counts.'
				: `${memberCount} people have access to this workspace.`}
		</Card.Description>
	</Card.Header>
	<Card.Content>
		<Button href={resolve('/dashboard/members')} variant="outline">Manage members</Button>
	</Card.Content>
</Card.Root>
