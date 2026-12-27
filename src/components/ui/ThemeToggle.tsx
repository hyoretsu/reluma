import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "@/stores/theme";
import { Button } from "./Button";

export function ThemeToggle() {
	const { mode, allowThemeToggle, setMode, effectiveMode, applyTheme } = useThemeStore();

	if (!allowThemeToggle) return null;

	const isDark = effectiveMode() === "dark";

	return (
		<Button
			variant="ghost"
			size="sm"
			onClick={() => {
				const next: "light" | "dark" | "system" = isDark ? "light" : "dark";
				setMode(next);
				applyTheme();
			}}
			aria-label={isDark ? "Usar tema claro" : "Usar tema escuro"}
		>
			{isDark ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
			{isDark ? "Claro" : "Escuro"}
		</Button>
	);
}
