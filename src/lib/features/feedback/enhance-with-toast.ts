import { applyAction, enhance } from '$app/forms';
import { refreshAll } from '$app/navigation';
import type { Action } from 'svelte/action';
import { notifyError, notifySaved } from './toast.js';

interface ToastOptions {
	message?: string;
	onSuccess?: () => void;
}

export const enhanceWithToast: Action<HTMLFormElement, string | ToastOptions> = (node, options) => {
	const { message, onSuccess } = typeof options === 'string' ? { message: options } : options;

	const lifecycle = enhance(node, () => async ({ result }) => {
		if (result.type === 'success') {
			notifySaved(message ?? 'Saved');
		} else if (result.type === 'failure') {
			const data = result.data as { message?: unknown } | undefined;
			notifyError(typeof data?.message === 'string' ? data.message : 'Action failed');
		} else if (result.type === 'error') {
			notifyError();
		}

		await applyAction(result);
		if (result.type === 'success') {
			await refreshAll();
			onSuccess?.();
		}
	});

	return { destroy: () => lifecycle.destroy() };
};
