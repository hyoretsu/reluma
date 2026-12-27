import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./Input";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import { ScrollArea } from "./ScrollArea";

export interface SelectOption {
	label: string;
	value: string;
}

export interface CustomSelectProps {
	options?: SelectOption[];
	value: string;
	onChange: (value: string) => void;
	searchable?: boolean;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	name?: string;
	id?: string;
}

export function CustomSelect({
	options = [],
	value,
	onChange,
	searchable = false,
	placeholder,
	className,
	disabled,
	name,
	id,
}: CustomSelectProps) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	const filtered = options.filter(
		option => !search || option.label.toLowerCase().includes(search.toLowerCase()),
	);

	useEffect(() => {
		if (!options.some(o => o.value === value) && filtered.length > 0) {
			onChange(filtered[0].value);
		}
	}, [options, value, filtered, onChange]);

	if (!disabled && filtered.length === 1 && !filtered.some(o => o.value === value)) {
		onChange(filtered[0].value);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<div className={cn("w-full", className)}>
					{searchable ? (
						<Input
							id={id}
							name={name}
							type="text"
							placeholder={placeholder}
							value={search}
							onChange={e => setSearch(e.target.value)}
							disabled={disabled}
						/>
					) : (
						<Input
							id={id}
							name={name}
							type="text"
							placeholder={placeholder}
							readOnly
							disabled={disabled}
						/>
					)}
				</div>
			</PopoverTrigger>
			<PopoverContent className="w-full popover-sm">
				<ScrollArea className="[height:var(--radix-popover-content-available-height)] max-h-60">
					{filtered.map(option => (
						<div
							key={option.value}
							onClick={() => {
								onChange(option.value);
								setOpen(false);
							}}
							className={cn(
								"px-3 py-2 text-sm cursor-pointer select-none",
								option.value === value
									? "bg-accent text-accent-foreground"
									: "text-foreground hover:bg-accent hover:text-accent-foreground",
							)}
						>
							{option.label}
						</div>
					))}
					{filtered.length === 0 && (
						<div className="px-3 py-2 text-sm text-muted-foreground">No results</div>
					)}
				</ScrollArea>
			</PopoverContent>
		</Popover>
	);
}
