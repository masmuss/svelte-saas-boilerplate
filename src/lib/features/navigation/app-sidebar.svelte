<script lang="ts">
	import OrganizationSwitcher from '#lib/features/organization/components/organization-switcher.svelte';
	import {
		createOrganizationSwitcher,
		type OrganizationSwitcherController
	} from '#lib/features/organization/state/organization-switcher.svelte.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { CurrentUser, EntitlementSummary, PermissionSet } from '#lib/types.ts';
	import type { ComponentProps } from 'svelte';
	import NavMain from './nav-main.svelte';
	import NavProjects from './nav-projects.svelte';
	import NavUser from './nav-user.svelte';
	import ShortcutHelp from './components/shortcut-help.svelte';
	import { buildNavigation, type OrganizationSource } from './model.js';

	let {
		ref = $bindable(null),
		user,
		organizations,
		activeOrganizationId = null,
		entitlements,
		permissions,
		activePath,
		collapsible = 'icon',
		...restProps
	}: ComponentProps<typeof Sidebar.Root> & {
		user: CurrentUser;
		organizations: OrganizationSource[];
		activeOrganizationId: string | null;
		entitlements: EntitlementSummary;
		permissions: PermissionSet;
		activePath: string;
	} = $props();

	const organizationSwitcher: OrganizationSwitcherController = createOrganizationSwitcher();
	const navigation = $derived(
		buildNavigation(organizations, entitlements, permissions, activePath)
	);
</script>

<Sidebar.Root bind:ref {collapsible} {...restProps}>
	<Sidebar.Header class="pe-12 md:pe-0">
		<OrganizationSwitcher
			organizationItems={navigation.organizations}
			{activeOrganizationId}
			switcher={organizationSwitcher}
		/>
	</Sidebar.Header>
	<Sidebar.Content>
		<nav class="flex flex-col gap-2" aria-label="Primary navigation">
			<NavMain items={navigation.main} />
			<NavProjects
				organizations={navigation.organizations}
				{activeOrganizationId}
				onSelect={organizationSwitcher.select}
				pending={organizationSwitcher.pending}
			/>
		</nav>
	</Sidebar.Content>
	<Sidebar.Footer class="flex flex-col gap-1">
		<ShortcutHelp />
		<NavUser {user} />
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>
