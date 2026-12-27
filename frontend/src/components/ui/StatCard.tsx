import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
	label: ReactNode;
	value: ReactNode;
	hint?: ReactNode;
	tone?: "default" | "destructive" | "success";
	onClick?: () => void;
}

const toneValueClass = {
	default: "text-foreground",
	destructive: "text-destructive",
	success: "text-success",
} as const;

export function StatCard({ hint, label, onClick, tone = "default", value }: StatCardProps) {
	const interactive = typeof onClick === "function";

	const body = (
		<>
			<p className="text-muted-foreground text-xs uppercase">{label}</p>
			<p className={cn("mt-1 text-xl font-bold", toneValueClass[tone])}>{value}</p>
			{hint != null && <p className="text-muted-foreground mt-1 text-[11px]">{hint}</p>}
		</>
	);

	const baseClass = "rounded-lg border border-border bg-card p-4 text-left transition";

	if (!interactive) {
		return <div className={baseClass}>{body}</div>;
	}

	return (
		<button
			className={cn(baseClass, "hover:border-foreground/30 hover:bg-muted cursor-pointer")}
			onClick={onClick}
			type="button"
		>
			{body}
		</button>
	);
}
