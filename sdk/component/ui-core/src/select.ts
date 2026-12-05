export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

/**
 * Classes for the native `<select>` primitive.
 */
export const selectClasses =
	"inline-flex h-9 w-fit field-sizing-content cursor-pointer appearance-none items-center rounded-md border border-input bg-transparent py-1 pl-4 pr-8 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-muted-foreground/10 [&>option]:bg-popover [&>option]:text-popover-foreground font-medium";

const chevronSvg =
	"<svg xmlns='http://www.w3.org/2000/svg' width='10' height='14' viewBox='0 0 10 14' fill='none' stroke='%23888' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'><path d='M5 1.5 8.5 5.5h-7zM5 12.5 1.5 8.5h7z'/></svg>";

/** Inline style for the select arrow (up/down triangles, neutral grey). */
export const selectChevronStyle = {
	appearance: "none",
	WebkitAppearance: "none",
	MozAppearance: "none",
	backgroundImage: `url("data:image/svg+xml,${chevronSvg}")`,
	backgroundRepeat: "no-repeat",
	backgroundPosition: "right 0.75rem center",
	backgroundSize: "0.625rem 0.875rem",
} as const;
