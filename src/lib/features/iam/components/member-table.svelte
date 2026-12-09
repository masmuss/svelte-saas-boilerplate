<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import { formatShortDate } from '#lib/format.js';
	import { getInitials } from '../member-utils.js';
	import MemberRowActions from './member-row-actions.svelte';

	let { members, canManage = false }: { members: MemberItem[]; canManage?: boolean } = $props();
</script>

<Table.Root class="min-w-[760px]">
	<Table.Caption class="sr-only">Organization members</Table.Caption>
	<Table.Header>
		<Table.Row>
			<Table.Head>Member</Table.Head>
			<Table.Head>Role</Table.Head>
			<Table.Head>Status</Table.Head>
			<Table.Head>Joined</Table.Head>
			<Table.Head class="text-end">Actions</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each members as member (member.id)}
			<Table.Row>
				<Table.Cell>
					<div class="flex min-w-0 items-center gap-3">
						<Avatar.Root class="size-9 rounded-lg">
							<Avatar.Image src={member.image ?? undefined} alt="" />
							<Avatar.Fallback class="rounded-lg bg-muted text-foreground">
								{getInitials(member.name)}
							</Avatar.Fallback>
						</Avatar.Root>
						<div class="min-w-0">
							<div class="truncate font-medium">{member.name}</div>
							<div class="truncate text-xs text-muted-foreground">{member.email}</div>
						</div>
					</div>
				</Table.Cell>
				<Table.Cell><Badge variant="outline">{member.role}</Badge></Table.Cell>
				<Table.Cell><Badge variant="secondary">Active</Badge></Table.Cell>
				<Table.Cell class="whitespace-nowrap text-muted-foreground">
					{formatShortDate(member.joinedAt)}
				</Table.Cell>
				<Table.Cell class="text-end">
					{#if canManage}
						<MemberRowActions {member} />
					{:else}
						<span class="text-muted-foreground">View only</span>
					{/if}
				</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
