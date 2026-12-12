<script lang="ts">
	import { resolve } from '$app/paths';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import CreditCardIcon from 'phosphor-svelte/lib/CreditCardIcon';

	let {
		organization,
		planKey,
		status,
		isActive,
		seats,
		memberCount,
		canViewBilling
	}: {
		organization: { name: string; slug: string };
		planKey: string | null;
		status: string | null;
		isActive: boolean;
		seats: number;
		memberCount: number | null;
		canViewBilling: boolean;
	} = $props();
</script>

<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
	<Card.Root>
		<Card.Header>
			<Card.Title>Organization details</Card.Title>
			<Card.Description>Core workspace information.</Card.Description>
		</Card.Header>
		<Card.Content>
			<dl class="grid gap-4 sm:grid-cols-2">
				<div class="flex flex-col gap-1">
					<dt class="text-sm text-muted-foreground">Name</dt>
					<dd class="font-medium">{organization.name}</dd>
				</div>
				<div class="flex flex-col gap-1">
					<dt class="text-sm text-muted-foreground">Slug</dt>
					<dd class="font-mono text-sm">{organization.slug}</dd>
				</div>
				<div class="flex flex-col gap-1">
					<dt class="text-sm text-muted-foreground">Plan</dt>
					<dd class="font-medium">{planKey ?? 'Free'}</dd>
				</div>
				<div class="flex flex-col gap-1">
					<dt class="text-sm text-muted-foreground">Members</dt>
					<dd class="font-medium tabular-nums">{memberCount ?? 'Restricted'}</dd>
				</div>
			</dl>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Workspace status</Card.Title>
			<Card.Description>Current subscription and access.</Card.Description>
		</Card.Header>
		<Card.Content class="flex flex-col gap-4">
			<div class="flex items-center justify-between gap-2">
				<span class="text-sm text-muted-foreground">Status</span>
				<Badge variant={isActive ? 'secondary' : 'outline'}>{status ?? 'inactive'}</Badge>
			</div>
			<div class="flex items-center justify-between gap-2">
				<span class="text-sm text-muted-foreground">Seats</span>
				<span class="font-medium tabular-nums">{seats}</span>
			</div>
			<div class="flex items-center justify-between gap-2">
				<span class="text-sm text-muted-foreground">Members</span>
				<span class="font-medium tabular-nums">{memberCount ?? 'Restricted'}</span>
			</div>
			{#if canViewBilling}
				<Button href={resolve('/dashboard/billing')} variant="outline" class="w-full">
					<CreditCardIcon data-icon="inline-start" aria-hidden="true" />
					View billing
				</Button>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
