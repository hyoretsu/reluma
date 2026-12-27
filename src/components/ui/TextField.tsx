import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./Input";
import { Label } from "./Label";

interface TextFieldProps extends Omit<ComponentPropsWithoutRef<"input">, "onChange"> {
	label?: ReactNode;
	caption?: ReactNode;
	error?: ReactNode;
	onValueChange?: (value: string) => void;
}

export function TextField({
	className,
	label,
	caption,
	error,
	id,
	onValueChange,
	...props
}: TextFieldProps) {
	return (
		<div className={cn("space-y-1", className)}>
			{label && <Label htmlFor={id}>{label}</Label>}
			<Input id={id} onChange={e => onValueChange?.(e.target.value)} {...props} />
			{caption && <p className="text-xs text-muted-foreground">{caption}</p>}
			{error && <p className="text-xs text-destructive">{error}</p>}
		</div>
	);
}
