import { resolve } from '$app/paths';
import type { NotificationItem } from '#lib/types.ts';

export const NOTIFICATION_GROUPS = ['Today', 'Yesterday', 'Earlier'] as const;
export type NotificationGroupLabel = (typeof NOTIFICATION_GROUPS)[number];

export interface NotificationGroup {
	label: NotificationGroupLabel;
	items: NotificationItem[];
}

export type NotificationFilter = 'all' | 'unread';

interface NotificationFilterOptions {
	filter: NotificationFilter;
	query: string;
}

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', {
	numeric: 'auto'
});
const audienceLabels: Record<string, string> = {
	user: 'Direct',
	tenant_role: 'Organization',
	platform: 'Platform'
};

export function getNotificationDateGroup(
	createdAt: string,
	now: Date = new Date()
): NotificationGroupLabel {
	const created = new Date(createdAt);
	if (created.toDateString() === now.toDateString()) return 'Today';

	const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
	if (created.toDateString() === yesterday.toDateString()) return 'Yesterday';
	return 'Earlier';
}

export function formatNotificationTime(createdAt: string, now: Date = new Date()): string {
	const seconds = Math.round((new Date(createdAt).getTime() - now.getTime()) / 1000);
	if (Math.abs(seconds) < SECONDS_PER_MINUTE) {
		return relativeTimeFormatter.format(seconds, 'second');
	}

	const minutes = Math.round(seconds / SECONDS_PER_MINUTE);
	if (Math.abs(minutes) < MINUTES_PER_HOUR) {
		return relativeTimeFormatter.format(minutes, 'minute');
	}

	const hours = Math.round(minutes / MINUTES_PER_HOUR);
	if (Math.abs(hours) < HOURS_PER_DAY) {
		return relativeTimeFormatter.format(hours, 'hour');
	}

	return relativeTimeFormatter.format(Math.round(hours / HOURS_PER_DAY), 'day');
}

export function getNotificationAudienceLabel(audience: string): string {
	return audienceLabels[audience] ?? audience.charAt(0).toUpperCase() + audience.slice(1);
}

export function resolveNotificationHref(href: string | null): string | null {
	if (!href) return null;
	return href.startsWith('http') ? href : (resolve as (route: string) => string)(href);
}

export function filterNotifications(
	notifications: readonly NotificationItem[],
	{ filter, query }: NotificationFilterOptions
): NotificationItem[] {
	const normalizedQuery = query.trim().toLowerCase();
	return notifications.filter((notification) => {
		const matchesQuery =
			!normalizedQuery ||
			`${notification.title} ${notification.body}`.toLowerCase().includes(normalizedQuery);
		const matchesFilter = filter === 'all' || !notification.readAt;
		return matchesQuery && matchesFilter;
	});
}

export function countUnreadNotifications(notifications: readonly NotificationItem[]): number {
	return notifications.filter((notification) => !notification.readAt).length;
}

const MAX_BADGE_COUNT = 9;

/** Badge label for the header bell: hidden at zero and capped so the count stays compact. */
export function formatUnreadBadge(count: number): string | null {
	if (count <= 0) return null;
	return count > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(count);
}

export function groupNotifications(
	notifications: readonly NotificationItem[],
	now: Date = new Date()
): NotificationGroup[] {
	const groups = new Map<NotificationGroupLabel, NotificationItem[]>(
		NOTIFICATION_GROUPS.map((label) => [label, []])
	);

	for (const notification of notifications) {
		const label = getNotificationDateGroup(notification.createdAt, now);
		groups.get(label)?.push(notification);
	}

	return NOTIFICATION_GROUPS.flatMap((label) => {
		const items = groups.get(label) ?? [];
		return items.length === 0 ? [] : [{ label, items }];
	});
}
