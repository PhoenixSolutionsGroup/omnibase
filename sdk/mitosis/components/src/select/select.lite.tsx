import { Show, useStore } from "@builder.io/mitosis";
import { cn, selectChevronStyle, selectClasses } from "@omnibase/ui-core";

export interface SelectProps {
	value?: string;
	placeholder?: string;
	disabled?: boolean;
	name?: string;
	ariaLabel?: string;
	className?: string;
	onValueChange?: (value: string) => void;
	children?: any;
}

export default function Select(props: SelectProps) {
	const state = useStore({
		handleChange(event: any) {
			const target = event.currentTarget as HTMLSelectElement;
			props.onValueChange?.(target.value);
			target.value = props.value ?? "";
		},
	});

	return (
		<select
			name={props.name}
			disabled={props.disabled}
			aria-label={props.ariaLabel}
			value={props.value ?? ""}
			style={selectChevronStyle}
			class={cn(selectClasses, props.className)}
			onChange={(event) => state.handleChange(event)}
		>
			<Show when={props.placeholder}>
				<option value="" disabled hidden>
					{props.placeholder}
				</option>
			</Show>
			{props.children}
		</select>
	);
}
