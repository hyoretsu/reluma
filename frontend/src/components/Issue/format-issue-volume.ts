export function formatIssueVolume(issue: {
	issueLabel: string;
	volume: number | string;
	year: number | string;
}): string {
	return `v. ${Number(issue.volume)} n. ${issue.issueLabel} (${Number(issue.year)})`;
}
