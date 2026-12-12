<script lang="ts">
	import * as Empty from '#lib/components/ui/empty/index.js';
	import UsersThreeIcon from 'phosphor-svelte/lib/UsersThreeIcon';

	let { hasMembers }: { hasMembers: boolean } = $props();
</script>

<Empty.Root class="rounded-xl border bg-card py-10">
	<Empty.Header>
		<Empty.Media variant="icon">
			<UsersThreeIcon aria-hidden="true" />
		</Empty.Media>
		<Empty.Title>{hasMembers ? 'No matching members' : 'No members yet'}</Empty.Title>
		<Empty.Description>
			{hasMembers
				? 'Try another name, email, or role filter.'
				: 'Members of this organization will appear here.'}
		</Empty.Description>
	</Empty.Header>
</Empty.Root>
