<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import { formatShortDate } from '#lib/format.js';
	import { getInitials, splitRoles } from '../member-utils.js';
	import MemberRowActions from './member-row-actions.svelte';

	let {
		member,
		members,
		canChangeRole = false,
		canRemove = false,
		currentUserId,
		callerRole
	}: {
		member: MemberItem;
		/** Full member list, used to protect the last owner. */
		members: MemberItem[];
		canChangeRole?: boolean;
		canRemove?: boolean;
		currentUserId: string;
		/** Role of the signed-in user in the active organization. */
		callerRole: string;
	} = $props();

	const roles = $derived(splitRoles(member.role));
</script>

<Card.Root size="sm">
	<Card.Content class="flex items-start gap-3">
		<Avatar.Root class="size-10 rounded-lg">
			<Avatar.Image src={member.image ?? undefined} alt="" />
			<Avatar.Fallback>{getInitials(member.name)}</Avatar.Fallback>
		</Avatar.Root>
		<div class="flex min-w-0 flex-1 flex-col gap-1">
			<div class="flex min-w-0 items-center gap-2">
				<span class="truncate font-medium">{member.name}</span>
				{#if member.userId === currentUserId}
					<Badge variant="secondary" class="shrink-0">You</Badge>
				{/if}
			</div>
			<span class="truncate text-xs text-muted-foreground">{member.email}</span>
			<div class="flex flex-wrap items-center gap-1">
				{#each roles as role (role)}
					<Badge variant={role === 'owner' ? 'default' : 'outline'} class="capitalize">
						{role}
					</Badge>
				{/each}
				<span class="text-xs text-muted-foreground">
					Joined {formatShortDate(member.joinedAt)}
				</span>
			</div>
		</div>
		{#if canChangeRole || canRemove}
			<MemberRowActions
				{member}
				{members}
				{canChangeRole}
				{canRemove}
				{currentUserId}
				{callerRole}
			/>
		{/if}
	</Card.Content>
</Card.Root>
