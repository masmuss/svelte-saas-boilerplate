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

export function matchesMemberFilters(member: MemberItem, { query, role }: MemberFilter): boolean {
	const normalizedQuery = query.trim().toLowerCase();
	const matchesQuery =
		!normalizedQuery || `${member.name} ${member.email}`.toLowerCase().includes(normalizedQuery);
	const matchesRole = role === ALL_ROLES_FILTER || member.role.split(',').includes(role);
	return matchesQuery && matchesRole;
}

export function filterMembers(members: readonly MemberItem[], filters: MemberFilter): MemberItem[] {
	return members.filter((member) => matchesMemberFilters(member, filters));
}
