import { useDefaultProps } from "@builder.io/mitosis";
import { buttonVariants, cn } from "@omnibase/ui-core";

export interface ButtonProps {
	variant?:
		| "default"
		| "destructive"
		| "outline"
		| "secondary"
		| "ghost"
		| "link";
	size?: "default" | "sm" | "lg" | "icon";
	className?: string;
	disabled?: boolean;
	type?: "button" | "submit" | "reset";
	onClick?: () => void;
	children?: any;
}

export default function Button(props: ButtonProps) {
	useDefaultProps({
		variant: "default",
		size: "default",
		type: "button",
	});

	return (
		<button
			type={props.type}
			disabled={props.disabled}
			class={cn(
				buttonVariants({
					variant: props.variant,
					size: props.size,
					className: props.className,
				}),
			)}
			onClick={() => props.onClick?.()}
		>
			{props.children}
		</button>
	);
}
