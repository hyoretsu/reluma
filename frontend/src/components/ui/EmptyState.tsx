import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
	className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
	return (
		<div
			className={cn(
				"border-border bg-surface/40 flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-10 text-center",
				className,
			)}
		>
			<p className="text-foreground text-sm font-semibold">{title}</p>
			{description && <p className="text-muted-foreground max-w-md text-xs">{description}</p>}
			{action && <div>{action}</div>}
		</div>
	);
}
