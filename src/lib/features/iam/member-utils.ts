import type { MemberItem } from '#lib/types.ts';

export const ALL_ROLES_FILTER = 'All';
export const MEMBERS_PAGE_SIZE = 10;

interface MemberFilter {
	query: string;
	role: string;
}

export function getInitials(name: string): string {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0] ?? '')
			.join('')
			.toUpperCase() || '?'
	);
}

/** Better Auth stores roles as a comma-separated string, e.g. "owner,admin". */
export function splitRoles(role: string): string[] {
	return role
		.split(',')
		.map((value) => value.trim())
		.filter(Boolean);
}

export function hasRole(member: MemberItem, role: string): boolean {
	return splitRoles(member.role).includes(role);
}

export function isLastOwner(member: MemberItem, members: readonly MemberItem[]): boolean {
	if (!hasRole(member, 'owner')) return false;
	return members.filter((candidate) => hasRole(candidate, 'owner')).length <= 1;
}

const OWNER_RANK = 4;
const ADMIN_RANK = 3;
const ROLE_RANK: Record<string, number> = {
	owner: OWNER_RANK,
	admin: ADMIN_RANK,
	member: 2,
	support: 1
};

/** Highest rank held by a (possibly comma-separated) role string. */
export function getRoleRank(role: string): number {
	return Math.max(0, ...splitRoles(role).map((value) => ROLE_RANK[value] ?? 0));
}

/** A caller may act on members at or below their rank; only owners may act on owners. */
export function canManageMember(callerRole: string, target: MemberItem): boolean {
	const callerRank = getRoleRank(callerRole);
	if (callerRank < ADMIN_RANK) return false;

	const targetRank = getRoleRank(target.role);
	if (targetRank === OWNER_RANK) return callerRank === OWNER_RANK;
	return callerRank >= targetRank;
}

/** Only owners may hand out the owner role; admins can assign the rest. */
export function canAssignRole(callerRole: string, nextRole: string): boolean {
	const callerRank = getRoleRank(callerRole);
	if (callerRank < ADMIN_RANK) return false;
	if (nextRole === 'owner') return callerRank === OWNER_RANK;
	return callerRank >= (ROLE_RANK[nextRole] ?? 0);
}

/**
 * Shared by the member row menu and the server action so the UI and the API
 * enforce the same rule.
 */
export function getRoleChangeBlockReason(
	member: MemberItem,
	members: readonly MemberItem[],
	nextRole: string
): string | null {
	const roles = splitRoles(member.role);
	if (roles.length > 1) {
		return 'This member has multiple roles. Update them from access control settings.';
	}
	if (roles.includes(nextRole)) return 'This member already has that role.';
	if (isLastOwner(member, members) && nextRole !== 'owner') {
		return 'The last owner cannot be demoted.';
	}
	return null;
}

/** Shared by the member row menu and the server action. */
export function getRemovalBlockReason(
	member: MemberItem,
	members: readonly MemberItem[],
	currentUserId: string
): string | null {
	if (member.userId === currentUserId) return 'You cannot remove yourself.';
	if (isLastOwner(member, members)) return 'The last owner cannot be removed.';
	return null;
}

/** Returns the first blocked target as "<name>: <reason>", or null when all can go. */
export function getBulkRemovalBlockReason(
	targets: readonly MemberItem[],
	members: readonly MemberItem[],
	currentUserId: string
): string | null {
	for (const target of targets) {
		const reason = getRemovalBlockReason(target, members, currentUserId);
		if (reason) return `${target.name}: ${reason}`;
	}
	return null;
}

export function matchesMemberFilters(member: MemberItem, { query, role }: MemberFilter): boolean {
	const normalizedQuery = query.trim().toLowerCase();
	const matchesQuery =
		!normalizedQuery || `${member.name} ${member.email}`.toLowerCase().includes(normalizedQuery);
	const matchesRole = role === ALL_ROLES_FILTER || hasRole(member, role);
	return matchesQuery && matchesRole;
}

export function filterMembers(members: readonly MemberItem[], filters: MemberFilter): MemberItem[] {
	return members.filter((member) => matchesMemberFilters(member, filters));
}
