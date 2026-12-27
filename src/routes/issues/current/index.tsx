import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/issues/current/")({
	beforeLoad: () => {
		throw redirect({ to: "/issues" });
	},
	component: () => null,
});
