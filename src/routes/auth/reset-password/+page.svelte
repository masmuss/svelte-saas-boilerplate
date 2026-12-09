<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { AuthShell, ResetPasswordForm } from '#lib/features/auth/index.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Reset Password | Svelte Boilerplate</title>
</svelte:head>

<AuthShell>
	<div class="flex flex-col gap-4">
		{#if data.token}
			<ResetPasswordForm form={data.form} />
		{:else}
			<Alert.Root variant="destructive">
				<Alert.Title>Reset link is incomplete</Alert.Title>
				<Alert.Description
					>This link is missing its token. Request a new reset link.</Alert.Description
				>
			</Alert.Root>
			<Button href={resolve('/auth/forgot-password')} variant="outline">Request a new link</Button>
		{/if}
		<a href={resolve('/auth/login')} class="text-center text-sm underline-offset-4 hover:underline">
			Back to login
		</a>
	</div>
</AuthShell>
