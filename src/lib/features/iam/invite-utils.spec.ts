import { describe, expect, it } from 'vitest';
import { countPendingInvitations, findExistingInvitee, isAtSeatCapacity } from './invite-utils.js';

const members = [{ email: 'Owner@Example.com' }];
const invitations = [
	{ email: 'pending@example.com', status: 'pending' },
	{ email: 'expired@example.com', status: 'expired' }
];

describe('invite utilities', () => {
	it('finds existing members case-insensitively', () => {
		expect(findExistingInvitee('owner@example.com', members, [])).toBe('member');
	});

	it('only blocks on pending invitations', () => {
		expect(findExistingInvitee('pending@example.com', [], invitations)).toBe('invitation');
		expect(findExistingInvitee('expired@example.com', [], invitations)).toBeNull();
		expect(findExistingInvitee('new@example.com', members, invitations)).toBeNull();
	});

	it('counts pending invitations only', () => {
		expect(countPendingInvitations(invitations)).toBe(1);
	});

	it('detects seat capacity and treats zero seats as unlimited', () => {
		expect(isAtSeatCapacity(5, 3, 2)).toBe(true);
		expect(isAtSeatCapacity(5, 3, 1)).toBe(false);
		expect(isAtSeatCapacity(0, 100, 100)).toBe(false);
	});
});
