<script lang="ts">
	import ConfirmAction from '#lib/components/confirm-action.svelte';
	import { enhanceWithToast } from '#lib/features/feedback/enhance-with-toast.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import type { MemberItem } from '#lib/types.ts';
	import DotsThreeIcon from 'phosphor-svelte/lib/DotsThreeIcon';
	import XCircleIcon from 'phosphor-svelte/lib/XCircleIcon';
	import {
		getRemovalBlockReason,
		getRoleChangeBlockReason,
		canAssignRole,
		canManageMember,
		splitRoles
	} from '../member-utils.js';
	import { organizationRoles } from '../schema.js';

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

	let removeOpen = $state(false);

	const roles = $derived(splitRoles(member.role));
	const manageable = $derived(canManageMember(callerRole, member));
	const removeBlockedReason = $derived(getRemovalBlockReason(member, members, currentUserId));
</script>

{#if (canChangeRole || canRemove) && manageable}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="ghost" size="icon-sm" aria-label={`Actions for ${member.name}`}>
					<DotsThreeIcon aria-hidden="true" />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="min-w-48">
			<DropdownMenu.Label>Manage {member.name}</DropdownMenu.Label>
			{#if canChangeRole}
				<DropdownMenu.Sub>
					<DropdownMenu.SubTrigger>Change role</DropdownMenu.SubTrigger>
					<DropdownMenu.SubContent>
						{#each organizationRoles as role (role)}
							<DropdownMenu.Item
								disabled={!canAssignRole(callerRole, role) ||
									getRoleChangeBlockReason(member, members, role) !== null}
							>
								{#snippet child({ props })}
									<form method="POST" action="?/role" use:enhanceWithToast={'Role updated'}>
										<input type="hidden" name="memberId" value={member.id} />
										<input type="hidden" name="role" value={role} />
										<button
											{...props}
											type="submit"
											class="w-full text-start capitalize"
											disabled={!canAssignRole(callerRole, role) ||
												getRoleChangeBlockReason(member, members, role) !== null}
										>
											{role}
											{#if roles.includes(role)}
												<span class="ms-auto text-xs text-muted-foreground">Current</span>
											{/if}
										</button>
									</form>
								{/snippet}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.SubContent>
				</DropdownMenu.Sub>
			{/if}
			{#if canRemove}
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					variant="destructive"
					disabled={removeBlockedReason !== null}
					onclick={() => (removeOpen = true)}
				>
					<XCircleIcon aria-hidden="true" />
					Remove member
				</DropdownMenu.Item>
				{#if removeBlockedReason}
					<p class="px-2 pb-1 text-xs text-muted-foreground">{removeBlockedReason}</p>
				{/if}
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	{#if canRemove}
		<ConfirmAction
			bind:open={removeOpen}
			trigger={false}
			title="Remove member?"
			description={`${member.name} will lose access to this organization.`}
			confirmLabel="Remove"
			action="?/remove"
			toastMessage="Member removed"
		>
			{#snippet fields()}
				<input type="hidden" name="memberId" value={member.id} />
			{/snippet}
		</ConfirmAction>
	{/if}
{/if}
