"use client";

import { format, isValid, parseISO } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

interface DateTimePickerProps {
	value?: string | null;
	onChange?: (value: string) => void;
	disabled?: boolean;
	"data-testid"?: string;
	variant?: "default" | "time" | "date";
}

// parseISO treats date-only strings ("2026-11-29") as local time,
// unlike `new Date()`, which treats them as UTC and can shift the day.
function parseValue(value?: string | null): Date | undefined {
	if (!value) return undefined;
	const parsed = parseISO(value);
	return isValid(parsed) ? parsed : undefined;
}

// Accepts "14:05", "14:05:09" and "14:05:09+02" (timetz), returns "HH:mm:ss" or ""
function parseTime(value?: string | null): string {
	const match = value?.match(/^(\d{2}):(\d{2})(?::(\d{2}))?/);
	return match ? `${match[1]}:${match[2]}:${match[3] ?? "00"}` : "";
}

export function DateTimePicker({
	value,
	onChange,
	disabled,
	"data-testid": testId,
	variant = "default",
}: DateTimePickerProps) {
	const [open, setOpen] = useState(false);

	if (variant === "time") {
		return (
			<Input
				type="time"
				step={1}
				className="w-auto"
				disabled={disabled}
				value={parseTime(value)}
				onChange={(e) => {
					const time = e.target.value;
					onChange?.(time.length === 5 ? `${time}:00` : time);
				}}
				data-testid={testId}
			/>
		);
	}

	const date = parseValue(value);
	const showTime = variant === "default";

	const handleSelect = (day?: Date) => {
		if (!day) return;

		if (variant === "date") {
			onChange?.(format(day, "yyyy-MM-dd"));
			setOpen(false);
			return;
		}

		const next = new Date(day);
		next.setHours(
			date?.getHours() ?? 0,
			date?.getMinutes() ?? 0,
			date?.getSeconds() ?? 0,
			0,
		);
		onChange?.(next.toISOString());
	};

	const handleTimeChange = (time: string) => {
		const [hours, minutes, seconds] = time.split(":").map(Number);
		if (Number.isNaN(hours)) return;
		const next = new Date(date ?? new Date());
		next.setHours(hours, minutes || 0, seconds || 0, 0);
		onChange?.(next.toISOString());
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger render={<div></div>}>
				<Button
					type="button"
					variant="outline"
					disabled={disabled}
					data-testid={testId}
				>
					<CalendarIcon />
					{date ? (
						<span>{format(date, showTime ? "PPp" : "PPP")}</span>
					) : (
						<span className="text-muted-foreground">
							{showTime ? "Pick a date and time" : "Pick a date"}
						</span>
					)}
				</Button>
			</PopoverTrigger>

			<PopoverContent className="w-auto p-0">
				<Calendar
					mode="single"
					selected={date}
					defaultMonth={date}
					onSelect={handleSelect}
				/>
				<div className="flex items-center gap-2 border-t p-3">
					{showTime && (
						<Input
							type="time"
							step={1}
							className="h-8"
							value={date ? format(date, "HH:mm:ss") : ""}
							onChange={(e) => handleTimeChange(e.target.value)}
						/>
					)}
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className={showTime ? undefined : "ml-auto"}
						disabled={!date}
						onClick={() => {
							onChange?.("");
							setOpen(false);
						}}
					>
						Clear
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
