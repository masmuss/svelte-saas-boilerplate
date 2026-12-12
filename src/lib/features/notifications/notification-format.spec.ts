import { describe, expect, it } from 'vitest';
import type { NotificationItem } from '#lib/types.ts';
import {
	countUnreadNotifications,
	filterNotifications,
	formatNotificationTime,
	formatUnreadBadge,
	getNotificationAudienceLabel,
	getNotificationDateGroup,
	groupNotifications,
	resolveNotificationHref
} from './notification-format.js';

const now = new Date('2026-01-03T12:00:00.000Z');

function notification(overrides: Partial<NotificationItem> = {}): NotificationItem {
	return {
		id: 'notification-1',
		title: 'Welcome',
		body: 'Your workspace is ready.',
		href: null,
		audience: 'user',
		organizationId: null,
		data: {},
		createdAt: '2026-01-03T11:30:00.000Z',
		readAt: null,
		...overrides
	};
}

describe('notification formatting', () => {
	it('groups notifications by relative day', () => {
		expect(getNotificationDateGroup('2026-01-03T08:00:00.000Z', now)).toBe('Today');
		expect(getNotificationDateGroup('2026-01-02T08:00:00.000Z', now)).toBe('Yesterday');
		expect(getNotificationDateGroup('2026-01-01T08:00:00.000Z', now)).toBe('Earlier');
	});

	it('formats relative time at each threshold', () => {
		expect(formatNotificationTime('2026-01-03T11:59:30.000Z', now)).toContain('second');
		expect(formatNotificationTime('2026-01-03T11:30:00.000Z', now)).toBe('30 minutes ago');
		expect(formatNotificationTime('2026-01-03T08:00:00.000Z', now)).toBe('4 hours ago');
		expect(formatNotificationTime('2026-01-01T12:00:00.000Z', now)).toBe('2 days ago');
	});

	it('maps audience values to readable labels', () => {
		expect(getNotificationAudienceLabel('user')).toBe('Direct');
		expect(getNotificationAudienceLabel('tenant_role')).toBe('Organization');
		expect(getNotificationAudienceLabel('platform')).toBe('Platform');
	});

	it('keeps external hrefs unchanged', () => {
		expect(resolveNotificationHref('https://example.com')).toBe('https://example.com');
		expect(resolveNotificationHref(null)).toBeNull();
	});

	it('caps the unread badge label', () => {
		expect(formatUnreadBadge(0)).toBeNull();
		expect(formatUnreadBadge(3)).toBe('3');
		expect(formatUnreadBadge(12)).toBe('9+');
	});
});

describe('notification filtering', () => {
	it('filters by unread state and search query', () => {
		const notifications = [
			notification({ id: 'unread', title: 'Welcome' }),
			notification({ id: 'read', title: 'Invoice', readAt: '2026-01-03T11:45:00.000Z' })
		];

		expect(filterNotifications(notifications, { filter: 'unread', query: '' })).toHaveLength(1);
		expect(filterNotifications(notifications, { filter: 'all', query: 'invoice' })).toHaveLength(1);
		expect(countUnreadNotifications(notifications)).toBe(1);
	});

	it('groups only non-empty sections in display order', () => {
		const groups = groupNotifications(
			[
				notification({ id: 'older', createdAt: '2026-01-01T08:00:00.000Z' }),
				notification({ id: 'today', createdAt: '2026-01-03T08:00:00.000Z' })
			],
			now
		);

		expect(groups.map((group) => group.label)).toEqual(['Today', 'Earlier']);
	});
});
