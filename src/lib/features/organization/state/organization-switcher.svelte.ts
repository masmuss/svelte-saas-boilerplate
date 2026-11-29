import { refreshAll } from '$app/navigation';
import { notifyError } from '#lib/features/feedback/toast.js';

export function createOrganizationSwitcher() {
	let error = $state<string | null>(null);
	let pending = $state(false);

	async function select(organizationId: string): Promise<boolean> {
		if (pending) return false;

		error = null;
		pending = true;

		try {
			const { authClient } = await import('#lib/auth-client.ts');
			const result = await authClient.organization.setActive({ organizationId });

			if (result.error) {
				error = result.error.message ?? 'Unable to switch organization.';
				notifyError(error);
				return false;
			}

			await refreshAll();
			return true;
		} catch {
			error = 'Unable to switch organization.';
			notifyError(error);
			return false;
		} finally {
			pending = false;
		}
	}

	return {
		get error() {
			return error;
		},
		get pending() {
			return pending;
		},
		select
	};
}

export type OrganizationSwitcherController = ReturnType<typeof createOrganizationSwitcher>;
