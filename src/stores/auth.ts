import { create } from "zustand";
import { authClient } from "@/lib/auth-client";

type AuthUser = NonNullable<Awaited<ReturnType<typeof authClient.getSession>>["data"]>["user"];
export interface AuthState {
	user: AuthUser | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	hydrated: boolean;
	error: string | null;
	role: string | null;
	clearError: () => void;
	setUser: (user: AuthUser | null) => void;
	logout: () => Promise<void>;
	signIn: (input: {
		email: string;
		password: string;
		invalidCredentialsMessage: string;
		defaultUserName: string;
	}) => Promise<void>;
	hydrateSession: () => Promise<void>;
}
export const useAuthStore = create<AuthState>((set, get) => ({
	clearError: () => set({ error: null }),
	error: null,
	hydrated: false,
	isAuthenticated: false,
	isLoading: false,
	logout: async () => {
		const result = await authClient.signOut();
		if (result.error) {
			set({ error: result.error.message });
			return;
		}
		set({ isAuthenticated: false, role: null, user: null });
	},
	role: null,
	setUser: user => {
		set({ hydrated: true, isAuthenticated: !!user, role: user?.role ?? null, user });
	},
	signIn: async ({ email, password, invalidCredentialsMessage }) => {
		set({ error: null, isLoading: true });
		try {
			const result = await authClient.signIn.email({ email, password });
			if (result.error) {
				set({ error: result.error.message || invalidCredentialsMessage });
				return;
			}
			get().setUser(result.data.user);
		} catch {
			set({ error: invalidCredentialsMessage });
		} finally {
			set({ isLoading: false });
		}
	},
	hydrateSession: async () => {
		const { data, error } = await authClient.getSession();
		if (!error && data?.user) {
			get().setUser(data.user);
		}
		set({ hydrated: true });
	},
	user: null,
}));
