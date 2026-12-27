import { createRootRoute, Outlet, useLocation } from "@tanstack/react-router";
import { AdminNav } from "@/components/AdminNav";
import { AppServices } from "@/components/AppServices";
import { DesktopUpdateBanner } from "@/components/desktop";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import NotFound from "@/components/NotFound";
import Sidebar from "@/components/Sidebar";

function RootComponent() {
	const isAdmin = useLocation({ select: ({ pathname }) => pathname.startsWith("/admin") });
	return (
		<div className="bg-background text-foreground min-h-screen">
			<AppServices />
			{isAdmin ? (
				<>
					<AdminNav />
					<main>
						<Outlet />
					</main>
				</>
			) : (
				<div className="shadow-[0_0_10px_#0007] md:mx-[7%] md:my-[2%]">
					<Header />
					<div className="flex flex-col px-[4vw] py-[4vh] md:flex-row md:px-[1vw]">
						<main className="border-brand-secondary bg-brand-background min-w-0 flex-1 rounded-[0_35px] border">
							<Outlet />
						</main>
						<Sidebar />
					</div>
					<Footer />
				</div>
			)}
			<DesktopUpdateBanner />
		</div>
	);
}

export const Route = createRootRoute({
	component: RootComponent,
	notFoundComponent: NotFound,
});
