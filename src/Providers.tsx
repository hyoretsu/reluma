import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "./stores/auth";
import { useThemeStore } from "./stores/theme";
import { useEffect, useLayoutEffect } from "react";

export const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
	const { hydrateSession } = useAuthStore.getState();
	const { applyTheme } = useThemeStore();

	useLayoutEffect(() => {
		applyTheme();
	}, [applyTheme]);

	useEffect(() => {
		void hydrateSession();
	}, [hydrateSession]);

	return (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
}
