<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import type { RoleSummary } from '../organization-format.js';
	import { getRoleAccessLevel, humanizePermission } from '../organization-format.js';

	let { summaries }: { summaries: RoleSummary[] } = $props();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Roles and permissions</Card.Title>
		<Card.Description>Baseline roles available in this organization.</Card.Description>
	</Card.Header>
	<Card.Content class="p-0">
		<Table.Root class="min-w-[720px]">
			<Table.Caption class="sr-only">Organization roles</Table.Caption>
			<Table.Header>
				<Table.Row>
					<Table.Head>Role</Table.Head>
					<Table.Head>Access level</Table.Head>
					<Table.Head>Members</Table.Head>
					<Table.Head>Permissions</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each summaries as summary (summary.role)}
					<Table.Row>
						<Table.Cell class="font-medium capitalize">{summary.role}</Table.Cell>
						<Table.Cell
							><Badge variant="outline">{getRoleAccessLevel(summary.role)}</Badge></Table.Cell
						>
						<Table.Cell class="tabular-nums">{summary.memberCount ?? 'Restricted'}</Table.Cell>
						<Table.Cell>
							<div class="flex flex-wrap gap-1.5">
								{#each summary.permissions as permission (permission)}
									<Badge variant="outline" class="rounded-sm">
										{humanizePermission(permission)}
									</Badge>
								{/each}
							</div>
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</Card.Content>
</Card.Root>
