import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import React from "react";
import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<
	React.ElementRef<typeof CheckboxPrimitive.Root>,
	React.ComponentPropsWithRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
	<CheckboxPrimitive.Root
		ref={ref}
		className={cn(
			"inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-ring shadow-[0_0_0_1px_hsl(var(--ring-alpha-value)/20%)] data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:data-[focus-visible]:ring-1 data-[state=checked]:data-[focus-visible]:ring-1 data-[state=indeterminate]:data-[focus-visible]:ring-1",
			className,
		)}
		{...props}
	>
		<CheckboxPrimitive.Indicator className="flex items-center justify-center" />
	</CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export type CheckboxProps = React.ComponentPropsWithoutRef<typeof Checkbox>;
export { Checkbox };
