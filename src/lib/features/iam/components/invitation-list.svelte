<script lang="ts">
	import { formatShortDate } from '#lib/format.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import type { InvitationItem } from '#lib/types.ts';
	import InvitationEmptyState from './invitation-empty-state.svelte';
	import InvitationRowActions from './invitation-row-actions.svelte';

	let {
		invitations,
		canResend = false,
		canCancel = false
	}: {
		invitations: InvitationItem[];
		canResend?: boolean;
		canCancel?: boolean;
	} = $props();
</script>

{#if invitations.length === 0}
	<InvitationEmptyState />
{:else}
	<Table.Root class="min-w-[680px]">
		<Table.Caption class="sr-only">Pending organization invitations</Table.Caption>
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
			{#each invitations as invitation (invitation.id)}
				<Table.Row>
					<Table.Cell class="max-w-72 font-medium break-all">{invitation.email}</Table.Cell>
					<Table.Cell><Badge variant="outline">{invitation.role}</Badge></Table.Cell>
					<Table.Cell><Badge variant="secondary">{invitation.status}</Badge></Table.Cell>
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
{/if}
