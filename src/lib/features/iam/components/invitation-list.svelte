<script lang="ts">
	import PaperPlaneIcon from 'phosphor-svelte/lib/PaperPlaneIcon';
	import { Badge, type BadgeVariant } from '#lib/components/ui/badge/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { formatShortDate } from '#lib/format.js';
	import { clampPage, paginate } from '#lib/pagination.js';
	import type { InvitationItem } from '#lib/types.ts';
	import {
		ALL_INVITATION_STATUS_FILTER,
		INVITATIONS_PAGE_SIZE,
		filterInvitations,
		getInvitationStatusLabel,
		getInvitationStatusOptions,
		getInvitationStatusTone
	} from '../invitation-utils.js';
	import { splitRoles } from '../member-utils.js';
	import InvitationRowActions from './invitation-row-actions.svelte';
	import InvitationToolbar from './invitation-toolbar.svelte';
	import ListPagination from './list-pagination.svelte';
	import TableCard from './table-card.svelte';
	import TableEmptyState from './table-empty-state.svelte';

	let {
		invitations,
		canResend = false,
		canCancel = false
	}: {
		invitations: InvitationItem[];
		canResend?: boolean;
		canCancel?: boolean;
	} = $props();

	let search = $state('');
	let status = $state(ALL_INVITATION_STATUS_FILTER);
	let page = $state(1);

	const statusOptions = $derived(getInvitationStatusOptions(invitations));
	const filteredInvitations = $derived(filterInvitations(invitations, { query: search, status }));
	const safePage = $derived(clampPage(page, filteredInvitations.length, INVITATIONS_PAGE_SIZE));
	const visibleInvitations = $derived(
		paginate(filteredInvitations, safePage, INVITATIONS_PAGE_SIZE)
	);

	function updateSearch(value: string) {
		search = value;
		page = 1;
	}

	function updateStatus(value: string) {
		status = value;
		page = 1;
	}

	function statusVariant(value: string): BadgeVariant {
		const tone = getInvitationStatusTone(value);
		if (tone === 'expired') return 'destructive';
		if (tone === 'pending') return 'secondary';
		return 'outline';
	}
</script>

{#if invitations.length === 0}
	<TableEmptyState
		title="No pending invitations"
		description="Invitations sent to teammates will appear here."
	>
		{#snippet icon()}
			<PaperPlaneIcon aria-hidden="true" />
		{/snippet}
	</TableEmptyState>
{:else}
	<div class="flex flex-col gap-4">
		<InvitationToolbar
			{search}
			{status}
			statuses={statusOptions}
			onSearchChange={updateSearch}
			onStatusChange={updateStatus}
		/>

		{#if filteredInvitations.length === 0}
			<TableEmptyState
				title="No matching invitations"
				description="Try another email or status filter."
			>
				{#snippet icon()}
					<PaperPlaneIcon aria-hidden="true" />
				{/snippet}
			</TableEmptyState>
		{:else}
			<TableCard>
				<Table.Root class="min-w-[680px]">
					<Table.Caption class="sr-only">Organization invitations</Table.Caption>
					<Table.Header>
						<Table.Row>
							<Table.Head>Email</Table.Head>
							<Table.Head>Role</Table.Head>
							<Table.Head>Status</Table.Head>
							<Table.Head>Sent</Table.Head>
							<Table.Head class="text-end">Actions</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each visibleInvitations as invitation (invitation.id)}
							<Table.Row>
								<Table.Cell class="max-w-72 font-medium break-all">{invitation.email}</Table.Cell>
								<Table.Cell>
									<div class="flex flex-wrap gap-1">
										{#each splitRoles(invitation.role) as role (role)}
											<Badge variant="outline" class="capitalize">{role}</Badge>
										{/each}
									</div>
								</Table.Cell>
								<Table.Cell>
									<Badge variant={statusVariant(invitation.status)}>
										{getInvitationStatusLabel(invitation.status)}
									</Badge>
								</Table.Cell>
								<Table.Cell class="whitespace-nowrap text-muted-foreground">
									{formatShortDate(invitation.createdAt)}
								</Table.Cell>
								<Table.Cell class="text-end">
									<InvitationRowActions {invitation} {canResend} {canCancel} />
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
				{#snippet pagination()}
					<ListPagination
						itemCount={filteredInvitations.length}
						pageSize={INVITATIONS_PAGE_SIZE}
						page={safePage}
						onPageChange={(next) => (page = next)}
					/>
				{/snippet}
			</TableCard>
		{/if}
	</div>
{/if}
