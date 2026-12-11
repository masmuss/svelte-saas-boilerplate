export interface RoleSummary {
	role: string;
	memberCount: number | null;
	permissions: string[];
}

const permissionLabels: Record<string, string> = {
	ac: 'Access control'
};

export function getOrganizationInitials(name: string): string {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0] ?? '')
			.join('')
			.toUpperCase() || 'O'
	);
}

export function humanizePermission(resource: string): string {
	if (permissionLabels[resource]) return permissionLabels[resource];

	const words = resource.replaceAll(/([a-z])([A-Z])/g, '$1 $2').replaceAll(/[-_]/g, ' ');
	return words.charAt(0).toUpperCase() + words.slice(1);
}

export function getRoleAccessLevel(role: string): 'Full' | 'Scoped' {
	return role === 'owner' || role === 'admin' ? 'Full' : 'Scoped';
}
