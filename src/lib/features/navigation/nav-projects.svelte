<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { useSidebar } from '#lib/components/ui/sidebar/index.js';
	import type { OrganizationItem } from '#lib/types.ts';
	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';

	let {
		organizations,
		activeOrganizationId,
		onSelect,
		pending = false
	}: {
		organizations: OrganizationItem[];
		activeOrganizationId: string | null;
		onSelect: (organizationId: string) => Promise<boolean>;
		pending?: boolean;
	} = $props();

	const sidebar = useSidebar();

	async function selectOrganization(organizationId: string) {
		const switched = await onSelect(organizationId);
		if (switched && sidebar.isMobile) sidebar.setOpenMobile(false);
	}
</script>

<Sidebar.Group class="group-data-[collapsible=icon]:hidden">
	<Sidebar.GroupLabel>Organizations</Sidebar.GroupLabel>
	<Sidebar.Menu>
		{#each organizations as organization (organization.id)}
			<Sidebar.MenuItem>
				<Sidebar.MenuButton isActive={organization.id === activeOrganizationId}>
					{#snippet child({ props })}
						<button
							{...props}
							type="button"
							onclick={() => void selectOrganization(organization.id)}
							aria-label={`Switch to ${organization.name}`}
							aria-pressed={organization.id === activeOrganizationId}
							disabled={pending}
							aria-busy={pending}
						>
							<organization.logo aria-hidden={true} />
							<span>{organization.name}</span>
							{#if organization.id === activeOrganizationId}
								<CheckIcon class="ms-auto" aria-hidden="true" />
							{/if}
						</button>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		{/each}
	</Sidebar.Menu>
</Sidebar.Group>
