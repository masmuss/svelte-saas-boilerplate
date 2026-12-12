import type { RequestEvent } from '@sveltejs/kit';
import { requireUser } from '#lib/server/auth/guards.ts';
import { getMemberMemberships } from './index.ts';

interface OrganizationRef {
	id: string;
}

/**
 * Audience scope for notification reads. Callers that already loaded the
 * user's organizations pass them in so the same request does not list them twice.
 */
export async function notificationScope(event: RequestEvent, organizations: OrganizationRef[]) {
	const user = requireUser(event);
	const memberships = await getMemberMemberships(
		user.id,
		organizations.map((organization) => organization.id)
	);

	return {
		userId: user.id,
		memberships,
		isPlatformAdmin: event.locals.isPlatformAdmin ?? false
	};
}
