import { refreshAll } from '$app/navigation';
import { superForm, type Infer, type SuperValidated } from 'sveltekit-superforms';
import { zod4Client } from 'sveltekit-superforms/adapters';
import { inviteMemberSchema, type InviteMemberSchema } from '../schema.js';

export type InviteMemberFormInitial = SuperValidated<Infer<InviteMemberSchema>>;

export interface SentInvitation {
	id: string;
	email: string;
}

export function createInviteMemberForm(
	initialForm: InviteMemberFormInitial,
	onSuccess?: (invitation: SentInvitation) => void
) {
	return superForm(initialForm, {
		validators: zod4Client(inviteMemberSchema),
		onResult: ({ result }) => {
			if (result.type !== 'success') return;

			const invitation = (result.data as { invitation?: SentInvitation } | undefined)?.invitation;
			void refreshAll();
			if (invitation) onSuccess?.(invitation);
		}
	});
}
