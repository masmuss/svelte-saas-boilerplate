<script lang="ts">
	import { navigating } from '$app/state';
	import PermissionDenied from '#lib/components/permission-denied.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { ProjectCreateForm, ProjectList } from '#lib/features/projects/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const loading = $derived(navigating?.to?.route.id === '/dashboard/projects');
</script>

<svelte:head>
	<title>Projects | Svelte Boilerplate</title>
</svelte:head>

{#if !data.allowed}
	<PermissionDenied
		title="Projects unavailable"
		description="Your role does not include permission to view projects for this organization."
	/>
{:else}
	<div class="flex flex-col gap-6">
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold">Projects</h1>
			<p class="text-sm text-muted-foreground">
				Organize work for the active organization. Access is scoped by your role.
			</p>
		</div>

		{#if data.canCreate}
			<Card.Root class="max-w-xl">
				<Card.Header>
					<Card.Title>New project</Card.Title>
					<Card.Description>Add a project to the current organization.</Card.Description>
				</Card.Header>
				<Card.Content>
					<ProjectCreateForm form={data.form} />
				</Card.Content>
			</Card.Root>
		{/if}

		{#if loading}
			<div class="flex flex-col gap-3" role="status" aria-live="polite" aria-busy="true">
				<span class="sr-only">Loading projects</span>
				<Skeleton class="h-24 w-full" />
				<Skeleton class="h-24 w-full" />
			</div>
		{:else}
			<ProjectList projects={data.projects} canCreate={data.canCreate} canDelete={data.canDelete} />
		{/if}
	</div>
{/if}
