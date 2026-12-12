<script lang="ts">
	import { resolve } from '$app/paths';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import CardsThreeIcon from 'phosphor-svelte/lib/CardsThreeIcon';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<main id="main-content" class="grid min-h-svh lg:grid-cols-2">
	<div class="flex flex-col gap-4 p-6 md:p-10">
		<div class="flex justify-center md:justify-start">
			<a href={resolve('/')} class="flex items-center gap-2 font-medium">
				<span
					class="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground"
				>
					<CardsThreeIcon class="size-4" aria-hidden="true" />
				</span>
				Svelte Boilerplate
			</a>
		</div>
		<div class="flex flex-1 items-center justify-center">
			<div class="w-full max-w-xs">
				{@render children()}
			</div>
		</div>
	</div>
	<aside
		class="hidden items-center justify-center bg-muted p-10 lg:flex"
		aria-label="About Svelte Boilerplate"
	>
		<div class="flex max-w-md flex-col gap-6">
			<div class="flex flex-col gap-2">
				<span
					class="flex size-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
				>
					<CardsThreeIcon class="size-5" aria-hidden="true" />
				</span>
				<h2 class="font-heading text-2xl font-medium tracking-tight">
					One workspace for your team
				</h2>
				<p class="text-sm text-muted-foreground">
					Authentication, organization roles, billing entitlements and notifications in a single
					SvelteKit starter.
				</p>
			</div>
			<Separator />
			<ul class="flex flex-col gap-3 text-sm">
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Role-based access per organization
				</li>
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Plan entitlements and usage history
				</li>
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Scoped notifications with read state
				</li>
			</ul>
		</div>
	</aside>
</main>
