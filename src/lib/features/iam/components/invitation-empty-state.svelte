<script lang="ts">
	import * as Empty from '#lib/components/ui/empty/index.js';
	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
</script>

<Empty.Root class="rounded-xl border bg-card py-10">
	<Empty.Header>
		<Empty.Media variant="icon">
			<PaperPlaneIcon aria-hidden="true" />
		</Empty.Media>
		<Empty.Title>No pending invitations</Empty.Title>
		<Empty.Description>Invitations sent to teammates will appear here.</Empty.Description>
	</Empty.Header>
</Empty.Root>
