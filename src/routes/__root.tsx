import { createRootRoute, Outlet } from "@tanstack/react-router";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";

function RootComponent() {
	return (
		<div className="bg-background text-foreground min-h-screen">
			<Header />
			<main className="flex flex-col lg:flex-row gap-6">
				<section className="flex-1 min-w-0 bg-background border-brand-secondary border rounded-[35px] p-6 md:p-8">
					<Outlet />
				</section>
				<aside className="w-full lg:w-64 shrink-0">
					<Sidebar />
				</aside>
			</main>
			<Footer />
		</div>
	);
}

export const Route = createRootRoute({
	component: RootComponent,
});
