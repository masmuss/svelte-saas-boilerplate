<script lang="ts">
	import ConfirmAction from '#lib/components/confirm-action.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import type { ProjectItem } from '#lib/types.ts';
	import FolderOpenIcon from 'phosphor-svelte/lib/FolderOpenIcon';

	let {
		projects,
		canCreate = false,
		canDelete = false
	}: { projects: ProjectItem[]; canCreate?: boolean; canDelete?: boolean } = $props();
</script>

{#if projects.length === 0}
	<Empty.Root class="rounded-xl border bg-card py-10">
		<Empty.Header>
			<Empty.Media variant="icon">
				<FolderOpenIcon aria-hidden="true" />
			</Empty.Media>
			<Empty.Title>No projects yet</Empty.Title>
			<Empty.Description>
				{canCreate
					? 'Use the New project form above to create the first project for this organization.'
					: 'Projects created by your organization will appear here.'}
			</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{:else}
	<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
		{#each projects as item (item.id)}
			<Card.Root>
				<Card.Header>
					<div class="flex min-w-0 items-start justify-between gap-2">
						<Card.Title class="min-w-0 flex-1 truncate">{item.name}</Card.Title>
						<Badge variant="secondary" class="shrink-0">Active</Badge>
					</div>
					<Card.Description class="line-clamp-2">
						{item.description || 'No description'}
					</Card.Description>
				</Card.Header>
				<Card.Footer class="flex items-center justify-between gap-2">
					<span class="text-xs text-muted-foreground">
						{new Date(item.createdAt).toLocaleDateString()}
					</span>
					{#if canDelete}
						<ConfirmAction
							title="Delete project?"
							description={`This permanently removes ${item.name}. This action cannot be undone.`}
							confirmLabel="Delete"
							triggerLabel={`Delete ${item.name}`}
							action="?/delete"
							toastMessage="Project deleted"
						>
							{#snippet fields()}
								<input type="hidden" name="id" value={item.id} />
							{/snippet}
						</ConfirmAction>
					{/if}
				</Card.Footer>
			</Card.Root>
		{/each}
	</div>
{/if}
