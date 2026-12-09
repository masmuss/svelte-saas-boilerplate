import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createOrganizationSchema } from '#lib/features/organization/index.js';
import { hasPermission } from '#lib/permissions.ts';
import { auth } from '#lib/server/auth.ts';
import { roles } from '#lib/server/authz/statements.ts';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

export const load: PageServerLoad = async (event) => {
	const organizations = await auth.api.listOrganizations({ headers: event.request.headers });
	const active = organizations.find(
		(organization) => organization.id === event.locals.organizationId
	);

	const [createForm, updateForm] = await Promise.all([
		superValidate(zod4(createOrganizationSchema)),
		superValidate(
			{ name: active?.name ?? '', slug: active?.slug ?? '' },
			zod4(createOrganizationSchema)
		)
	]);
	const canViewMembers = hasPermission(event.locals.permissions ?? {}, 'ac:read');
	const memberList =
		active && canViewMembers
			? await auth.api.listMembers({
					headers: event.request.headers,
					query: { organizationId: active.id }
				})
			: null;
	const organizationMembers = memberList?.members ?? [];

	const roleSummaries = Object.entries(roles).map(([role, definition]) => ({
		role,
		memberCount: canViewMembers
			? organizationMembers.filter((member) =>
					member.role
						.split(',')
						.map((value) => value.trim())
						.includes(role)
				).length
			: null,
		permissions: Object.entries(definition.statements)
			.filter(([, actions]) => actions.length > 0)
			.map(([resource]) => resource)
	}));

	return {
		activeOrganization: active ? { id: active.id, name: active.name, slug: active.slug } : null,
		canUpdate: Boolean(active),
		memberCount: canViewMembers ? organizationMembers.length : null,
		roleSummaries,
		createForm,
		updateForm
	};
};

export const actions: Actions = {
	create: async (event) => {
		const form = await superValidate(event, zod4(createOrganizationSchema));
		if (!form.valid) return fail(400, { form });

		try {
			const organization = await auth.api.createOrganization({
				headers: event.request.headers,
				body: { name: form.data.name, slug: form.data.slug }
			});

			await auth.api.setActiveOrganization({
				headers: event.request.headers,
				body: { organizationId: organization.id }
			});
		} catch {
			form.message = 'Could not create organization. The slug may already be in use.';
			return fail(500, { form });
		}

		return redirect(303, '/dashboard');
	},

	update: async (event) => {
		const form = await superValidate(event, zod4(createOrganizationSchema));
		const organizationId = event.locals.organizationId;
		if (!organizationId) {
			form.message = 'No active organization.';
			return fail(400, { form });
		}

		if (!form.valid) return fail(400, { form });

		try {
			await auth.api.updateOrganization({
				headers: event.request.headers,
				body: {
					organizationId,
					data: { name: form.data.name, slug: form.data.slug }
				}
			});
			form.message = 'Organization updated.';
			return { form };
		} catch {
			form.message = 'Could not update organization.';
			return fail(500, { form });
		}
	}
};
