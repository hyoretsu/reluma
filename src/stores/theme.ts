import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeState {
	mode: ThemeMode;
	defaultTheme: ThemeMode;
	allowThemeToggle: boolean;
	systemMode: "light" | "dark";
	setMode: (mode: ThemeMode) => void;
	setSystemMode: (mode: "light" | "dark") => void;
	setDefaultTheme: (defaultTheme: ThemeMode) => void;
	setAllowThemeToggle: (allow: boolean) => void;
	effectiveMode: () => "light" | "dark";
	applyTheme: () => void;
}

function resolveSystemMode(): "light" | "dark" {
	if (typeof window === "undefined") return "light";
	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export const useThemeStore = create<ThemeState>()(
	persist(
		(set, get) => ({
			mode: "system",
			defaultTheme: "light",
			allowThemeToggle: true,
			systemMode: "light",

			setMode: (mode) => set({ mode }),

			setSystemMode: (systemMode) => set({ systemMode }),

			setDefaultTheme: (defaultTheme) => set({ defaultTheme }),

			setAllowThemeToggle: (allowThemeToggle) => set({ allowThemeToggle }),

			effectiveMode: () => {
				const { mode, defaultTheme, systemMode } = get();
				if (mode === "light") return "light";
				if (mode === "dark") return "dark";
				return systemMode ?? defaultTheme;
			},

			applyTheme: () => {
				if (typeof document === "undefined") return;
				const effective = get().effectiveMode();
				const root = document.documentElement;
				root.classList.remove("light", "dark");
				root.classList.add(effective);
				root.style.colorScheme = effective;
			},
		}),
		{
			name: "aufklarung-theme",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ mode: state.mode }),
		},
	),
);

// Sincroniza com a preferência do sistema em tempo real.
if (typeof window !== "undefined") {
	const media = window.matchMedia("(prefers-color-scheme: dark)");
	const handler = (event: MediaQueryListEvent) => {
		useThemeStore.getState().setSystemMode(event.matches ? "dark" : "light");
		useThemeStore.getState().applyTheme();
	};
	media.addEventListener("change", handler);
}
