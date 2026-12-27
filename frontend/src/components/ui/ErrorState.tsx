import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	className?: string;
}

export function ErrorState({ title, description, action, className }: ErrorStateProps) {
	return (
		<div
			className={cn(
				"border-destructive/40 bg-destructive/5 flex flex-col items-center justify-center gap-3 rounded-lg border px-6 py-10 text-center",
				className,
			)}
			role="alert"
		>
			<p className="text-destructive text-sm font-semibold">{title}</p>
			{description && <p className="text-muted-foreground max-w-md text-xs">{description}</p>}
			{action && <div>{action}</div>}
		</div>
	);
}
