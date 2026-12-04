export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

/**
 * Classes for the native `<select>` primitive. `appearance-none` hides the
 * browser arrow, which `selectChevronStyle` draws back as a background image so
 * the element needs no wrapper and `className` lands on the select itself.
 */
export const selectClasses =
	"flex h-9 w-full cursor-pointer appearance-none items-center rounded-md border border-input bg-transparent py-2 pl-3 pr-8 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-muted-foreground/10 [&>option]:bg-popover [&>option]:text-popover-foreground";

const chevronSvg =
	"<svg xmlns='http://www.w3.org/2000/svg' width='10' height='14' viewBox='0 0 10 14' fill='%23888'><path d='M5 0 9.5 5.5h-9zM5 14 .5 8.5h9z'/></svg>";

/** Inline style for the select arrow (up/down triangles, neutral grey). */
export const selectChevronStyle = {
	backgroundImage: `url("data:image/svg+xml,${chevronSvg}")`,
	backgroundRepeat: "no-repeat",
	backgroundPosition: "right 0.75rem center",
	backgroundSize: "0.625rem 0.875rem",
};
