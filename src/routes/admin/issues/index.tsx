import { createFileRoute } from "@tanstack/react-router";

import { requireAdminBeforeLoad } from "@/lib/admin-guard";

const Issues = () => {
	return <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6" />;
};

export const Route = createFileRoute("/admin/issues/")({
	beforeLoad: requireAdminBeforeLoad,
	component: Issues,
});
