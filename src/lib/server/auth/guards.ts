import { redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { User } from 'better-auth';

export function requireUser(event: RequestEvent): User {
	if (!event.locals.user) {
		const redirectTo = `${event.url.pathname}${event.url.search}`;
		redirect(302, `/auth/login?redirectTo=${encodeURIComponent(redirectTo)}`);
	}

	return event.locals.user;
}
