import { redirect } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import { useAuthStore } from "@/stores/auth";

export async function requireAdminBeforeLoad() {
	const { data, error } = await authClient.getSession();
	if (error && error.status !== 401) {
		throw new Error(error.message || `HTTP ${error.status}`);
	}
	useAuthStore.getState().setUser(data?.user ?? null);

	const { isAuthenticated, role } = useAuthStore.getState();
	if (!isAuthenticated || role !== "admin") {
		throw redirect({ to: "/" });
	}
}
