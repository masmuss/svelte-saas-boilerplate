<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import { formatShortDate } from '#lib/format.js';
	import { getInitials, splitRoles } from '../member-utils.js';
	import MemberRowActions from './member-row-actions.svelte';

	let {
		members,
		allMembers,
		canChangeRole = false,
		canRemove = false,
		currentUserId
	}: {
		members: MemberItem[];
		/** Full member list, used to protect the last owner. */
		allMembers: MemberItem[];
		canChangeRole?: boolean;
		canRemove?: boolean;
		currentUserId: string;
	} = $props();

	const hasActions = $derived(canChangeRole || canRemove);
</script>

<Table.Root class="min-w-[640px]">
	<Table.Caption class="sr-only">Organization members</Table.Caption>
	<Table.Header>
		<Table.Row>
			<Table.Head>Member</Table.Head>
			<Table.Head>Role</Table.Head>
			<Table.Head>Joined</Table.Head>
			{#if hasActions}
				<Table.Head class="text-end">Actions</Table.Head>
			{/if}
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each members as member (member.id)}
			<Table.Row>
				<Table.Cell>
					<div class="flex min-w-0 items-center gap-3">
						<Avatar.Root class="size-9 rounded-lg">
							<Avatar.Image src={member.image ?? undefined} alt="" />
							<Avatar.Fallback>
								{getInitials(member.name)}
							</Avatar.Fallback>
						</Avatar.Root>
						<div class="min-w-0">
							<div class="flex min-w-0 items-center gap-2">
								<span class="truncate font-medium">{member.name}</span>
								{#if member.userId === currentUserId}
									<Badge variant="secondary" class="shrink-0">You</Badge>
								{/if}
							</div>
							<div class="truncate text-xs text-muted-foreground">{member.email}</div>
						</div>
					</div>
				</Table.Cell>
				<Table.Cell>
					<div class="flex flex-wrap gap-1">
						{#each splitRoles(member.role) as role (role)}
							<Badge variant={role === 'owner' ? 'default' : 'outline'} class="capitalize">
								{role}
							</Badge>
						{/each}
					</div>
				</Table.Cell>
				<Table.Cell class="whitespace-nowrap text-muted-foreground">
					{formatShortDate(member.joinedAt)}
				</Table.Cell>
				{#if hasActions}
					<Table.Cell class="text-end">
						<MemberRowActions
							{member}
							members={allMembers}
							{canChangeRole}
							{canRemove}
							{currentUserId}
						/>
					</Table.Cell>
				{/if}
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
