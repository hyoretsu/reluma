import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/issues/current/")({
	beforeLoad: () => {
		throw redirect({ params: { number: "19" }, to: "/issues/$number" });
	},
	component: () => null,
});
