<script lang="ts">
	import { resolve } from '$app/paths';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { useSidebar } from '#lib/components/ui/sidebar/index.js';
	import type { OrganizationItem } from '#lib/types.ts';
	import CaretUpDownIcon from 'phosphor-svelte/lib/CaretUpDownIcon';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';
	import type { OrganizationSwitcherController } from '../state/organization-switcher.svelte.js';

	let {
		organizationItems,
		activeOrganizationId,
		switcher
	}: {
		organizationItems: OrganizationItem[];
		activeOrganizationId: string | null;
		switcher: OrganizationSwitcherController;
	} = $props();

	const sidebar = useSidebar();

	const activeOrg = $derived(
		organizationItems.find((organization) => organization.id === activeOrganizationId) ?? null
	);
</script>

<Sidebar.Menu>
	{#if organizationItems.length === 0}
		<Sidebar.MenuItem>
			<Sidebar.MenuButton size="lg">
				{#snippet child({ props })}
					<a href={resolve('/dashboard/organization')} {...props}>
						<div class="grid flex-1 text-start text-sm leading-tight">
							<span class="truncate font-medium">No organization</span>
							<span class="truncate text-xs">Create one to continue</span>
						</div>
						<CaretUpDownIcon class="ms-auto" aria-hidden={true} />
					</a>
				{/snippet}
			</Sidebar.MenuButton>
		</Sidebar.MenuItem>
	{:else}
		<Sidebar.MenuItem>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Sidebar.MenuButton
							{...props}
							size="lg"
							class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
							aria-busy={switcher.pending}
						>
							{#if activeOrg}
								<div
									class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
								>
									<activeOrg.logo class="size-4" aria-hidden={true} />
								</div>
								<div class="grid flex-1 text-start text-sm leading-tight">
									<span class="truncate font-medium">{activeOrg.name}</span>
									<span class="truncate text-xs">{activeOrg.plan}</span>
								</div>
							{:else}
								<div class="grid flex-1 text-start text-sm leading-tight">
									<span class="truncate font-medium">Select organization</span>
									<span class="truncate text-xs">Choose one to continue</span>
								</div>
							{/if}
							<CaretUpDownIcon class="ms-auto" aria-hidden={true} />
						</Sidebar.MenuButton>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content
					class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
					align="start"
					side={sidebar.isMobile ? 'bottom' : 'right'}
					sideOffset={4}
				>
					<DropdownMenu.Label class="text-xs text-muted-foreground"
						>Organizations</DropdownMenu.Label
					>
					{#if switcher.error}
						<DropdownMenu.Label class="text-xs text-destructive"
							>{switcher.error}</DropdownMenu.Label
						>
					{/if}
					<DropdownMenu.Group>
						{#each organizationItems as organization (organization.id)}
							<DropdownMenu.Item
								onSelect={async () => {
									const switched = await switcher.select(organization.id);
									if (switched && sidebar.isMobile) sidebar.setOpenMobile(false);
								}}
								disabled={switcher.pending}
								class="gap-2 p-2"
							>
								<div class="flex size-6 items-center justify-center rounded-md border">
									<organization.logo class="size-3.5 shrink-0" aria-hidden={true} />
								</div>
								{organization.name}
								{#if organization.id === activeOrganizationId}
									<CheckIcon class="size-4 text-muted-foreground" aria-hidden={true} />
								{/if}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Group>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</Sidebar.MenuItem>
	{/if}
</Sidebar.Menu>
