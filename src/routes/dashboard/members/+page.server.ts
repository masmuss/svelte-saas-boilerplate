import { fail, type RequestEvent } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	canAssignRole,
	canManageMember,
	countPendingInvitations,
	findExistingInvitee,
	getBulkRemovalBlockReason,
	getRemovalBlockReason,
	getRoleChangeBlockReason,
	inviteMemberSchema,
	isAtSeatCapacity,
	organizationRoles
} from '#lib/features/iam/index.js';
import { hasPermission } from '#lib/permissions.ts';
import { auth } from '#lib/server/auth.ts';
import { getAuthFailure } from '#lib/server/auth/errors.ts';
import { requireUser } from '#lib/server/auth/guards.ts';
import { toInvitationItem, toMemberItem } from '#lib/server/auth/members.ts';
import { consumeRateLimit, rateLimitKey } from '#lib/server/security/rate-limit.ts';
import type { MemberItem } from '#lib/types.ts';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

const BULK_REMOVE_LIMIT = 20;
const ACTION_WINDOW_MS = 60_000;
const INVITE_LIMIT = 10;
const MUTATION_LIMIT = 20;

function takeActionLimit(event: RequestEvent, action: string, max: number) {
	return consumeRateLimit(rateLimitKey(event, action), max, ACTION_WINDOW_MS);
}

export const load: PageServerLoad = async (event) => {
	const organizationId = event.locals.organizationId;
	const permissions = event.locals.permissions ?? {};

	if (!organizationId || !hasPermission(permissions, 'ac:read')) {
		return {
			allowed: false,
			canInvite: false,
			canChangeRole: false,
			canRemove: false,
			currentUserRole: null,
			members: [],
			invitations: [],
			canResendInvitations: false,
			canCancelInvitations: false,
			form: await superValidate(zod4(inviteMemberSchema))
		};
	}

	const [members, invitations] = await Promise.all([
		auth.api.listMembers({ headers: event.request.headers, query: { organizationId } }),
		auth.api.listInvitations({ headers: event.request.headers, query: { organizationId } })
	]);

	return {
		allowed: true,
		canInvite: hasPermission(permissions, 'invitation:create'),
		canChangeRole: hasPermission(permissions, 'member:update'),
		canRemove: hasPermission(permissions, 'member:delete'),
		currentUserRole: event.locals.role ?? null,
		members: members.members.map((member) => toMemberItem(member)),
		invitations: invitations.map((invitation) => toInvitationItem(invitation)),
		canResendInvitations: hasPermission(permissions, 'invitation:create'),
		canCancelInvitations: hasPermission(permissions, 'invitation:cancel'),
		form: await superValidate(zod4(inviteMemberSchema))
	};
};

export const actions: Actions = {
	invite: async (event) => {
		const form = await superValidate(event, zod4(inviteMemberSchema));
		const organizationId = event.locals.organizationId;
		if (!organizationId || !hasPermission(event.locals.permissions ?? {}, 'invitation:create')) {
			form.message = 'You cannot invite members to this organization.';
			return fail(403, { form });
		}

		const limit = await takeActionLimit(event, 'member-invite', INVITE_LIMIT);
		if (!limit.allowed) {
			form.message = `Too many invitations. Try again in ${limit.retryAfter}s.`;
			return fail(429, { form });
		}

		if (!form.valid) return fail(400, { form });

		const [members, invitations] = await Promise.all([
			auth.api.listMembers({ headers: event.request.headers, query: { organizationId } }),
			auth.api.listInvitations({ headers: event.request.headers, query: { organizationId } })
		]);
		const memberItems = members.members.map((member) => toMemberItem(member));
		const invitationItems = invitations.map((invitation) => toInvitationItem(invitation));

		const existing = findExistingInvitee(form.data.email, memberItems, invitationItems);
		if (existing) {
			form.errors.email = [
				existing === 'member'
					? 'This email already belongs to a member.'
					: 'An invitation is already pending for this email.'
			];
			return fail(400, { form });
		}

		if (
			isAtSeatCapacity(
				event.locals.entitlements?.seats ?? 0,
				memberItems.length,
				countPendingInvitations(invitationItems)
			)
		) {
			form.message = 'All seats are in use. Upgrade your plan or remove a member first.';
			return fail(400, { form });
		}

		try {
			const invitation = await auth.api.createInvitation({
				headers: event.request.headers,
				body: { ...form.data, organizationId }
			});
			return { form, invitation: { id: invitation.id, email: form.data.email } };
		} catch (error) {
			const message = error instanceof Error ? error.message : '';
			if (/already/i.test(message)) {
				form.errors.email = [
					'This email already belongs to the organization or has an invitation.'
				];
				return fail(400, { form });
			}
			form.message = 'Could not send invitation.';
			return fail(500, { form });
		}
	},

	role: async (event) => {
		const organizationId = event.locals.organizationId;
		if (!organizationId || !hasPermission(event.locals.permissions ?? {}, 'member:update')) {
			return fail(403, { message: 'You cannot change member roles.' });
		}

		const limit = await takeActionLimit(event, 'member-role', MUTATION_LIMIT);
		if (!limit.allowed) {
			return fail(429, { message: `Too many requests. Try again in ${limit.retryAfter}s.` });
		}

		const formData = await event.request.formData();
		const memberId = formData.get('memberId');
		const role = formData.get('role');

		if (typeof memberId !== 'string' || !memberId) return fail(400, { message: 'Missing member.' });
		if (typeof role !== 'string' || !organizationRoles.includes(role as never)) {
			return fail(400, { message: 'Invalid role.' });
		}

		try {
			const members = await auth.api.listMembers({
				headers: event.request.headers,
				query: { organizationId }
			});
			const memberItems = members.members.map((member) => toMemberItem(member));
			const target = memberItems.find((member) => member.id === memberId);
			if (!target) return fail(404, { message: 'Member not found.' });

			const callerRole = event.locals.role ?? '';
			if (!canManageMember(callerRole, target)) {
				return fail(403, { message: 'You cannot manage this member.' });
			}
			if (!canAssignRole(callerRole, role)) {
				return fail(403, { message: 'You cannot assign that role.' });
			}

			const blocked = getRoleChangeBlockReason(target, memberItems, role);
			if (blocked) return fail(400, { message: blocked });

			await auth.api.updateMemberRole({
				headers: event.request.headers,
				body: { memberId, role, organizationId }
			});
			return { success: true };
		} catch (cause) {
			const failure = getAuthFailure(cause, 'Could not update member role');
			return fail(failure.status, { message: failure.message });
		}
	},

	remove: async (event) => {
		const organizationId = event.locals.organizationId;
		if (!organizationId || !hasPermission(event.locals.permissions ?? {}, 'member:delete')) {
			return fail(403, { message: 'You cannot remove members.' });
		}

		const limit = await takeActionLimit(event, 'member-remove', MUTATION_LIMIT);
		if (!limit.allowed) {
			return fail(429, { message: `Too many requests. Try again in ${limit.retryAfter}s.` });
		}

		const formData = await event.request.formData();
		const memberId = formData.get('memberId');
		if (typeof memberId !== 'string' || !memberId) return fail(400, { message: 'Missing member.' });

		try {
			const user = requireUser(event);
			const members = await auth.api.listMembers({
				headers: event.request.headers,
				query: { organizationId }
			});
			const memberItems = members.members.map((member) => toMemberItem(member));
			const target = memberItems.find((member) => member.id === memberId);
			if (!target) return fail(404, { message: 'Member not found.' });

			if (!canManageMember(event.locals.role ?? '', target)) {
				return fail(403, { message: 'You cannot manage this member.' });
			}

			const blocked = getRemovalBlockReason(target, memberItems, user.id);
			if (blocked) return fail(400, { message: blocked });

			await auth.api.removeMember({
				headers: event.request.headers,
				body: { memberIdOrEmail: memberId, organizationId }
			});
			return { success: true };
		} catch (cause) {
			const failure = getAuthFailure(cause, 'Could not remove member');
			return fail(failure.status, { message: failure.message });
		}
	},

	removeMany: async (event) => {
		const organizationId = event.locals.organizationId;
		if (!organizationId || !hasPermission(event.locals.permissions ?? {}, 'member:delete')) {
			return fail(403, { message: 'You cannot remove members.' });
		}

		const limit = await takeActionLimit(event, 'member-remove-many', MUTATION_LIMIT);
		if (!limit.allowed) {
			return fail(429, { message: `Too many requests. Try again in ${limit.retryAfter}s.` });
		}

		const formData = await event.request.formData();
		const memberIds = [
			...new Set(
				formData
					.getAll('memberIds')
					.filter((value): value is string => typeof value === 'string' && value.length > 0)
			)
		];
		if (memberIds.length === 0) return fail(400, { message: 'Select at least one member.' });
		if (memberIds.length > BULK_REMOVE_LIMIT) {
			return fail(400, { message: `Remove at most ${BULK_REMOVE_LIMIT} members at once.` });
		}

		let removed = 0;
		try {
			const user = requireUser(event);
			const members = await auth.api.listMembers({
				headers: event.request.headers,
				query: { organizationId }
			});
			const memberItems = members.members.map((member) => toMemberItem(member));
			const targets = memberIds
				.map((id) => memberItems.find((member) => member.id === id))
				.filter((member): member is MemberItem => member !== undefined);
			if (targets.length !== memberIds.length) return fail(404, { message: 'Member not found.' });

			const callerRole = event.locals.role ?? '';
			const unmanageable = targets.find((target) => !canManageMember(callerRole, target));
			if (unmanageable) {
				return fail(403, { message: `You cannot manage ${unmanageable.name}.` });
			}

			const blocked = getBulkRemovalBlockReason(targets, memberItems, user.id);
			if (blocked) return fail(400, { message: blocked });

			for (const target of targets) {
				await auth.api.removeMember({
					headers: event.request.headers,
					body: { memberIdOrEmail: target.id, organizationId }
				});
				removed += 1;
			}
			return { success: true, removed };
		} catch (cause) {
			const failure = getAuthFailure(cause, 'Could not remove members');
			return fail(failure.status, {
				message: removed > 0 ? `${failure.message} (${removed} removed)` : failure.message
			});
		}
	},

	resend: async (event) => {
		const organizationId = event.locals.organizationId;
		if (!organizationId || !hasPermission(event.locals.permissions ?? {}, 'invitation:create')) {
			return fail(403, { message: 'You cannot resend invitations.' });
		}

		const limit = await takeActionLimit(event, 'invitation-resend', INVITE_LIMIT);
		if (!limit.allowed) {
			return fail(429, { message: `Too many requests. Try again in ${limit.retryAfter}s.` });
		}

		const formData = await event.request.formData();
		const email = formData.get('email');
		const role = formData.get('role');
		const roleKeys = typeof role === 'string' ? role.split(',').map((key) => key.trim()) : [];
		if (
			typeof email !== 'string' ||
			typeof role !== 'string' ||
			roleKeys.length === 0 ||
			roleKeys.some((key) => !organizationRoles.includes(key as never))
		) {
			return fail(400, { message: 'Invalid invitation.' });
		}

		try {
			await auth.api.createInvitation({
				headers: event.request.headers,
				body: { email, role, organizationId, resend: true }
			});
			return { success: true };
		} catch {
			return fail(500, { message: 'Could not resend invitation.' });
		}
	},

	cancel: async (event) => {
		if (!hasPermission(event.locals.permissions ?? {}, 'invitation:cancel')) {
			return fail(403, { message: 'You cannot cancel invitations.' });
		}

		const limit = await takeActionLimit(event, 'invitation-cancel', MUTATION_LIMIT);
		if (!limit.allowed) {
			return fail(429, { message: `Too many requests. Try again in ${limit.retryAfter}s.` });
		}

		const formData = await event.request.formData();
		const invitationId = formData.get('invitationId');
		if (typeof invitationId !== 'string' || !invitationId) {
			return fail(400, { message: 'Missing invitation.' });
		}

		try {
			await auth.api.cancelInvitation({
				headers: event.request.headers,
				body: { invitationId }
			});
			return { success: true };
		} catch {
			return fail(500, { message: 'Could not cancel invitation.' });
		}
	}
};
