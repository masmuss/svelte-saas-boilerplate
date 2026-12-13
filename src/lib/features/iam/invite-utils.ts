export type ExistingInvitee = 'member' | 'invitation';

interface InviteeMember {
	email: string;
}

interface InviteeInvitation {
	email: string;
	status: string;
}

export function countPendingInvitations(invitations: readonly InviteeInvitation[]): number {
	return invitations.filter((invitation) => invitation.status === 'pending').length;
}

/** `seats <= 0` means the plan does not define a seat limit. */
export function isAtSeatCapacity(
	seats: number,
	memberCount: number,
	pendingInvitationCount: number
): boolean {
	if (seats <= 0) return false;
	return memberCount + pendingInvitationCount >= seats;
}

export function findExistingInvitee(
	email: string,
	members: readonly InviteeMember[],
	invitations: readonly InviteeInvitation[]
): ExistingInvitee | null {
	const normalized = email.trim().toLowerCase();

	if (members.some((member) => member.email.trim().toLowerCase() === normalized)) {
		return 'member';
	}

	const hasPendingInvitation = invitations.some(
		(invitation) =>
			invitation.status === 'pending' && invitation.email.trim().toLowerCase() === normalized
	);
	return hasPendingInvitation ? 'invitation' : null;
}
