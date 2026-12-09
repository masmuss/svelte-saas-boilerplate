const shortDateFormatter = new Intl.DateTimeFormat('en', {
	month: 'numeric',
	day: 'numeric',
	year: 'numeric'
});

export function formatShortDate(value: string): string {
	return shortDateFormatter.format(new Date(value));
}
