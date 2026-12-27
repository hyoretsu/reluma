import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import React from "react";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const ScrollArea = React.forwardRef<
	React.ElementRef<typeof ScrollAreaPrimitive.Root>,
	ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
>(({ className, children, ...props }, ref) => (
	<ScrollAreaPrimitive.Root ref={ref} className={cn("relative", className)} {...props}>
		<ScrollAreaPrimitive.Viewport className="h-full w-full rounded-md" style={{ position: "relative" }}>{children}</ScrollAreaPrimitive.Viewport>
	</ScrollAreaPrimitive.Root>
));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;

export { ScrollArea };
