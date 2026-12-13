import { describe, expect, it } from 'vitest';
import type { InvitationItem } from '#lib/types.ts';
import {
	ALL_INVITATION_STATUS_FILTER,
	canCancelInvitation,
	canCopyInvitationLink,
	filterInvitations,
	getInvitationStatusLabel,
	getInvitationStatusOptions,
	getInvitationStatusTone,
	matchesInvitationFilters
} from './invitation-utils.js';

function invitation(overrides: Partial<InvitationItem> = {}): InvitationItem {
	return {
		id: 'invitation-1',
		email: 'teammate@example.com',
		role: 'member',
		status: 'pending',
		createdAt: '2026-01-01T00:00:00.000Z',
		...overrides
	};
}

describe('invitation utilities', () => {
	it('humanizes known and unknown statuses', () => {
		expect(getInvitationStatusLabel('pending')).toBe('Pending');
		expect(getInvitationStatusLabel('expired')).toBe('Expired');
		expect(getInvitationStatusLabel('revoked')).toBe('Revoked');
	});

	it('maps statuses to display tones', () => {
		expect(getInvitationStatusTone('pending')).toBe('pending');
		expect(getInvitationStatusTone('expired')).toBe('expired');
		expect(getInvitationStatusTone('accepted')).toBe('neutral');
	});

	it('only offers link and cancel actions for pending invitations', () => {
		expect(canCopyInvitationLink('pending')).toBe(true);
		expect(canCopyInvitationLink('expired')).toBe(false);
		expect(canCancelInvitation('pending')).toBe(true);
		expect(canCancelInvitation('expired')).toBe(false);
	});

	it('derives status filter options from the invitations', () => {
		expect(
			getInvitationStatusOptions([
				invitation(),
				invitation({ id: 'invitation-2', status: 'expired' }),
				invitation({ id: 'invitation-3', status: 'pending' })
			])
		).toEqual(['pending', 'expired']);
	});

	it('filters by email and status', () => {
		const items = [invitation(), invitation({ id: 'invitation-2', status: 'expired' })];
		expect(
			filterInvitations(items, { query: 'teammate', status: ALL_INVITATION_STATUS_FILTER })
		).toHaveLength(2);
		expect(filterInvitations(items, { query: '', status: 'expired' })).toHaveLength(1);
		expect(
			matchesInvitationFilters(invitation(), {
				query: 'missing',
				status: ALL_INVITATION_STATUS_FILTER
			})
		).toBe(false);
	});
});
