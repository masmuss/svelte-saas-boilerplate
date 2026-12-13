import type { InvitationItem } from '#lib/types.ts';

export const ALL_INVITATION_STATUS_FILTER = 'All';
export const INVITATIONS_PAGE_SIZE = 10;

const STATUS_LABELS: Record<string, string> = {
	pending: 'Pending',
	expired: 'Expired',
	canceled: 'Canceled',
	rejected: 'Rejected',
	accepted: 'Accepted'
};

export type InvitationStatusTone = 'pending' | 'expired' | 'neutral';

interface InvitationFilter {
	query: string;
	status: string;
}

export function getInvitationStatusLabel(status: string): string {
	return STATUS_LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1);
}

export function getInvitationStatusTone(status: string): InvitationStatusTone {
	if (status === 'pending') return 'pending';
	if (status === 'expired') return 'expired';
	return 'neutral';
}

/** Only pending invitations still have a usable accept link. */
export function canCopyInvitationLink(status: string): boolean {
	return status === 'pending';
}

export function canCancelInvitation(status: string): boolean {
	return status === 'pending';
}

export function getInvitationStatusOptions(invitations: readonly InvitationItem[]): string[] {
	return [...new Set(invitations.map((invitation) => invitation.status))];
}

export function matchesInvitationFilters(
	invitation: InvitationItem,
	{ query, status }: InvitationFilter
): boolean {
	const normalizedQuery = query.trim().toLowerCase();
	const matchesQuery = !normalizedQuery || invitation.email.toLowerCase().includes(normalizedQuery);
	const matchesStatus = status === ALL_INVITATION_STATUS_FILTER || invitation.status === status;
	return matchesQuery && matchesStatus;
}

export function filterInvitations(
	invitations: readonly InvitationItem[],
	filters: InvitationFilter
): InvitationItem[] {
	return invitations.filter((invitation) => matchesInvitationFilters(invitation, filters));
}
