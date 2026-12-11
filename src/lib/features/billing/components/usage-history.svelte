<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import type { UsageRecordItem } from '#lib/types.ts';

	let { records }: { records: UsageRecordItem[] } = $props();

	function humanizeMetric(value: string): string {
		const words = value.replaceAll(/([a-z])([A-Z])/g, '$1 $2').replaceAll(/[-_]/g, ' ');
		return words.charAt(0).toUpperCase() + words.slice(1);
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Usage history</Card.Title>
		<Card.Description>Metered consumption for the current organization.</Card.Description>
	</Card.Header>
	<Card.Content>
		{#if records.length === 0}
			<Empty.Root class="px-6 py-6">
				<Empty.Header>
					<Empty.Title>No usage recorded</Empty.Title>
					<Empty.Description>Usage for this billing period will appear here.</Empty.Description>
				</Empty.Header>
			</Empty.Root>
		{:else}
			<div class="flex flex-col gap-2">
				{#each records as record (record.id)}
					<div
						class="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
					>
						<div class="flex flex-col gap-0.5">
							<span class="font-medium">{humanizeMetric(record.metric)}</span>
							<span class="text-xs text-muted-foreground">
								{new Date(record.periodStart).toLocaleDateString()} to
								{new Date(record.periodEnd).toLocaleDateString()}
							</span>
						</div>
						<span class="font-mono text-sm">{record.quantity.toLocaleString()}</span>
					</div>
				{/each}
			</div>
		{/if}
	</Card.Content>
</Card.Root>
