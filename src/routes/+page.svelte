<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
</script>

<svelte:head>
	<title>Svelte Boilerplate</title>
</svelte:head>

<main id="main-content" class="flex min-h-svh items-center justify-center px-6 py-12">
	<Card.Root class="w-full max-w-2xl">
		<Card.Header>
			<Card.Title class="text-3xl"><h1>Svelte Boilerplate</h1></Card.Title>
			<Card.Description class="text-base">
				SvelteKit starter with authentication, organizations, roles, billing entitlements and
				notifications.
			</Card.Description>
		</Card.Header>
		<Card.Content class="flex flex-col gap-6">
			<ul class="flex flex-col gap-2 text-sm">
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Authentication and organization roles
				</li>
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Billing entitlements and usage tracking
				</li>
				<li class="flex items-center gap-2">
					<CheckIcon class="size-4 text-muted-foreground" aria-hidden="true" />
					Notifications scoped to users and organizations
				</li>
			</ul>
			<div class="flex flex-wrap items-center gap-3">
				<Button href={resolve('/auth/signup')}>Create account</Button>
				<Button href={resolve('/auth/login')} variant="outline">Sign in</Button>
			</div>
		</Card.Content>
		<Card.Footer class="text-xs text-muted-foreground"
			>SvelteKit · Bun · Drizzle · PostgreSQL</Card.Footer
		>
	</Card.Root>
</main>
