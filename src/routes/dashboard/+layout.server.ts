import type { LayoutServerLoad } from './$types';
import { hasPermission } from '#lib/permissions.ts';
import { auth } from '#lib/server/auth.ts';
import { toCurrentUser } from '#lib/server/auth/dto.ts';
import { requireUser } from '#lib/server/auth/guards.ts';
import { countUnread, listNotifications } from '#lib/server/notifications/index.ts';
import { toNotificationItem } from '#lib/server/notifications/dto.ts';
import { notificationScope } from '#lib/server/notifications/scope.ts';
import type { NotificationItem } from '#lib/types.ts';

const BELL_ITEM_LIMIT = 6;

export const load: LayoutServerLoad = async (event) => {
	const entitlements = event.locals.entitlements;
	const permissions = event.locals.permissions ?? {};
	const user = requireUser(event);
	const organizations = await auth.api.listOrganizations({ headers: event.request.headers });

	let notificationSummary: {
		allowed: boolean;
		unreadCount: number;
		items: NotificationItem[];
	} = { allowed: false, unreadCount: 0, items: [] };

	if (hasPermission(permissions, 'notification:read')) {
		const scope = await notificationScope(event, organizations);
		const [unreadCount, rows] = await Promise.all([
			countUnread(scope),
			listNotifications({ ...scope, limit: BELL_ITEM_LIMIT })
		]);
		notificationSummary = {
			allowed: true,
			unreadCount,
			items: rows.map((row) => toNotificationItem(row))
		};
	}

	return {
		user: toCurrentUser(user),
		organizations,
		activeOrganizationId: event.locals.organizationId ?? null,
		entitlements: {
			planKey: entitlements?.planKey ?? null,
			status: entitlements?.status ?? null,
			isActive: entitlements?.isActive ?? false,
			seats: entitlements?.seats ?? 1,
			limits: entitlements?.limits ?? {},
			features: entitlements?.features ?? {}
		},
		permissions,
		notificationSummary,
		activePath: event.url.pathname
	};
};
