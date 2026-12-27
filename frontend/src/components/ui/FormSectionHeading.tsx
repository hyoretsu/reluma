import type { ReactNode } from "react";

interface FormSectionHeadingProps {
	children: ReactNode;
}

export function FormSectionHeading({ children }: FormSectionHeadingProps) {
	return (
		<div className="col-span-full flex items-center gap-3 pt-4">
			<span className="text-label-bold text-muted-foreground whitespace-nowrap">{children}</span>
			<hr className="border-border flex-1" />
		</div>
	);
}
