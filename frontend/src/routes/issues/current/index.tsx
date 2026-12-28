import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useGetIssuesCurrent } from "@/lib/api/generated/api";

function CurrentIssue() {
	const router = useRouter();

	const { data } = useGetIssuesCurrent();

	if (!data) {
		return null;
	}

	router.navigate({ to: `/issues/${String(data.number)}` });

	return null;
}

export const Route = createFileRoute("/issues/current/")({
	component: CurrentIssue,
});
