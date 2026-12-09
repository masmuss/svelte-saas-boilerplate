import { describe, expect, it } from 'vitest';
import {
	getOrganizationInitials,
	getRoleAccessLevel,
	humanizePermission
} from './organization-format.js';

describe('organization formatting', () => {
	it('builds initials from an organization name', () => {
		expect(getOrganizationInitials('Seed Org')).toBe('SO');
		expect(getOrganizationInitials('')).toBe('O');
	});

	it('humanizes permission resources', () => {
		expect(humanizePermission('ac')).toBe('Access control');
		expect(humanizePermission('billingRead')).toBe('Billing Read');
	});

	it('maps administrative roles to full access', () => {
		expect(getRoleAccessLevel('owner')).toBe('Full');
		expect(getRoleAccessLevel('admin')).toBe('Full');
		expect(getRoleAccessLevel('member')).toBe('Scoped');
	});
});
