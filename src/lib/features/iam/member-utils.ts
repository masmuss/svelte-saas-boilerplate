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

export function clampPage(page: number, itemCount: number, pageSize: number): number {
	const lastPage = Math.max(1, Math.ceil(itemCount / pageSize));
	return Math.min(Math.max(1, Math.floor(page)), lastPage);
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
