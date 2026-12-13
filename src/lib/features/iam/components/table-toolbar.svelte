<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import type { Snippet } from 'svelte';

	let {
		search,
		onSearchChange,
		placeholder,
		ariaLabel,
		children
	}: {
		search: string;
		onSearchChange: (value: string) => void;
		placeholder: string;
		ariaLabel: string;
		/** Filter controls rendered next to the search input. */
		children?: Snippet;
	} = $props();
</script>

<Card.Root class="py-0">
	<Card.Content class="p-3 md:p-4">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<InputGroup.Root class="w-full sm:w-72">
				<InputGroup.Input
					value={search}
					oninput={(event) => onSearchChange(event.currentTarget.value)}
					{placeholder}
					aria-label={ariaLabel}
				/>
				<InputGroup.Addon>
					<MagnifyingGlassIcon aria-hidden="true" />
				</InputGroup.Addon>
			</InputGroup.Root>
			{@render children?.()}
		</div>
	</Card.Content>
</Card.Root>
