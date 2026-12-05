import { For, useDefaultProps, useStore } from "@builder.io/mitosis";
import {
	buildTenantFormData,
	buildTenantOptions,
	cn,
	resolveTenantSelection,
} from "@omnibase/ui-core";
import Select from "../select/select.lite";

export interface SwitchActiveTenantProps {
	tenants: { id: string; name: string }[];
	currentTenantId?: string;
	formAction?: (formData: FormData) => void | Promise<void>;
	placeholder?: string;
	className?: string;
	onTenantChange?: (tenantId: string) => void;
	onCreateTenant?: () => void;
	createTenantLabel?: string;
}

export default function SwitchActiveTenant(props: SwitchActiveTenantProps) {
	useDefaultProps({
		placeholder: "Select tenant...",
		createTenantLabel: "Create Tenant",
	});

	const state = useStore({
		isLoading: false,
		get options() {
			return buildTenantOptions({
				tenants: props.tenants,
				canCreate: Boolean(props.onCreateTenant),
				createLabel: props.createTenantLabel as string,
			});
		},
		async handleChange(value: string) {
			const selection = resolveTenantSelection(value, props.currentTenantId);

			if (selection.type === "create") {
				props.onCreateTenant?.();
				return;
			}
			if (selection.type === "noop") return;

			state.isLoading = true;
			try {
				props.onTenantChange?.(selection.tenantId);
				if (props.formAction) {
					await props.formAction(buildTenantFormData(selection.tenantId));
				}
			} catch (error) {
				console.error("Failed to switch tenant:", error);
			} finally {
				state.isLoading = false;
			}
		},
	});

	return (
		<Select
			value={props.currentTenantId}
			placeholder={props.placeholder}
			disabled={state.isLoading}
			className={cn("mx-4 max-w-64", props.className)}
			onValueChange={(value) => state.handleChange(value)}
		>
			<For each={state.options}>
				{(option) => (
					<option
						key={option.value}
						value={option.value}
						disabled={option.disabled}
					>
						{option.label}
					</option>
				)}
			</For>
		</Select>
	);
}
