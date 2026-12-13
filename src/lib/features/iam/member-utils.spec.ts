import { describe, expect, it } from 'vitest';
import type { MemberItem } from '#lib/types.ts';
import {
	ALL_ROLES_FILTER,
	canAssignRole,
	canManageMember,
	filterMembers,
	getBulkRemovalBlockReason,
	getInitials,
	getRemovalBlockReason,
	getRoleChangeBlockReason,
	getRoleRank,
	hasRole,
	isLastOwner,
	matchesMemberFilters,
	splitRoles
} from './member-utils.js';

const member: MemberItem = {
	id: 'member-1',
	userId: 'user-1',
	name: 'Seed User',
	email: 'seed@example.com',
	image: null,
	role: 'owner',
	joinedAt: '2026-01-01T00:00:00.000Z'
};

describe('member utilities', () => {
	it('builds avatar initials from a display name', () => {
		expect(getInitials('Seed User')).toBe('SU');
		expect(getInitials('')).toBe('?');
	});

	it('matches members by name, email, and role', () => {
		expect(matchesMemberFilters(member, { query: 'seed', role: ALL_ROLES_FILTER })).toBe(true);
		expect(matchesMemberFilters(member, { query: '', role: 'admin' })).toBe(false);
		expect(matchesMemberFilters(member, { query: 'missing', role: ALL_ROLES_FILTER })).toBe(false);
	});

	it('filters a member collection', () => {
		const other = { ...member, id: 'member-2', role: 'admin', name: 'Other Admin' };
		expect(filterMembers([member, other], { query: '', role: 'admin' })).toEqual([other]);
	});

	it('splits multi-role strings and matches any held role', () => {
		const multi = { ...member, role: 'owner, admin' };
		expect(splitRoles(multi.role)).toEqual(['owner', 'admin']);
		expect(hasRole(multi, 'admin')).toBe(true);
		expect(matchesMemberFilters(multi, { query: '', role: 'admin' })).toBe(true);
	});

	it('detects the last owner', () => {
		expect(isLastOwner(member, [member])).toBe(true);
		expect(isLastOwner(member, [member, { ...member, id: 'member-2' }])).toBe(false);
		expect(isLastOwner({ ...member, role: 'admin' }, [member])).toBe(false);
	});

	it('blocks unsafe role changes', () => {
		expect(getRoleChangeBlockReason(member, [member], 'admin')).toBe(
			'The last owner cannot be demoted.'
		);
		expect(getRoleChangeBlockReason(member, [member], 'owner')).toBe(
			'This member already has that role.'
		);

		const multi = { ...member, id: 'member-2', role: 'owner,admin' };
		expect(getRoleChangeBlockReason(multi, [member, multi], 'admin')).toContain('multiple roles');

		const admin = { ...member, id: 'member-3', role: 'admin' };
		expect(getRoleChangeBlockReason(admin, [member, admin], 'member')).toBeNull();
	});

	it('blocks unsafe removals', () => {
		expect(getRemovalBlockReason(member, [member], 'user-1')).toBe('You cannot remove yourself.');
		expect(getRemovalBlockReason(member, [member], 'user-2')).toBe(
			'The last owner cannot be removed.'
		);

		const admin = { ...member, id: 'member-2', userId: 'user-2', role: 'admin' };
		expect(getRemovalBlockReason(admin, [member, admin], 'user-1')).toBeNull();
	});

	it('reports the first blocked member in a bulk removal', () => {
		const admin = { ...member, id: 'member-2', userId: 'user-2', role: 'admin' };
		expect(getBulkRemovalBlockReason([admin], [member, admin], 'user-1')).toBeNull();
		expect(getBulkRemovalBlockReason([member, admin], [member, admin], 'user-2')).toBe(
			'Seed User: The last owner cannot be removed.'
		);
	});

	it('ranks roles and restricts management by rank', () => {
		expect(getRoleRank('owner')).toBe(4);
		expect(getRoleRank('member,admin')).toBe(3);
		expect(getRoleRank('')).toBe(0);

		const owner = member;
		const admin = { ...member, id: 'member-2', userId: 'user-2', role: 'admin' };
		const plain = { ...member, id: 'member-3', userId: 'user-3', role: 'member' };

		expect(canManageMember('owner', owner)).toBe(true);
		expect(canManageMember('admin', owner)).toBe(false);
		expect(canManageMember('admin', admin)).toBe(true);
		expect(canManageMember('admin', plain)).toBe(true);
		expect(canManageMember('member', plain)).toBe(false);
	});

	it('restricts role assignment by caller rank', () => {
		expect(canAssignRole('owner', 'owner')).toBe(true);
		expect(canAssignRole('admin', 'owner')).toBe(false);
		expect(canAssignRole('admin', 'admin')).toBe(true);
		expect(canAssignRole('admin', 'member')).toBe(true);
		expect(canAssignRole('member', 'member')).toBe(false);
	});
});
