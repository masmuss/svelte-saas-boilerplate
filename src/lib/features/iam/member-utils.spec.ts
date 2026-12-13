import { describe, expect, it } from 'vitest';
import type { MemberItem } from '#lib/types.ts';
import {
	ALL_ROLES_FILTER,
	clampPage,
	filterMembers,
	getInitials,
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

	it('clamps pages to the available range', () => {
		expect(clampPage(3, 10, 10)).toBe(1);
		expect(clampPage(0, 25, 10)).toBe(1);
		expect(clampPage(3, 25, 10)).toBe(3);
		expect(clampPage(5, 0, 10)).toBe(1);
	});
});
