import type { SelectOption } from "./select";

/** Minimal tenant shape. `AuthTenant` from `@omnibase/core-js` satisfies it. */
export interface TenantSummary {
	id: string;
	name: string;
}

export const CREATE_TENANT_VALUE = "__create_tenant__";
export const TENANT_SEPARATOR_VALUE = "__tenant_separator__";

export interface BuildTenantOptionsInput {
	tenants: TenantSummary[];
	/** Adds a trailing "create" option when true. */
	canCreate: boolean;
	createLabel: string;
}

/**
 * Turns tenants into select options. A native `<select>` has no separator
 * element, so the create option is preceded by a disabled divider option.
 */
export function buildTenantOptions(
	input: BuildTenantOptionsInput,
): SelectOption[] {
	const options: SelectOption[] = input.tenants.map((tenant) => ({
		value: tenant.id,
		label: tenant.name,
	}));

	if (input.canCreate) {
		options.push(
			{ value: TENANT_SEPARATOR_VALUE, label: "──────────", disabled: true },
			{ value: CREATE_TENANT_VALUE, label: input.createLabel },
		);
	}

	return options;
}

export type TenantSelection =
	| { type: "create" }
	| { type: "noop" }
	| { type: "switch"; tenantId: string };

/** Decides what a select change means for the tenant switcher. */
export function resolveTenantSelection(
	value: string,
	currentTenantId?: string,
): TenantSelection {
	if (value === CREATE_TENANT_VALUE) return { type: "create" };
	if (value === TENANT_SEPARATOR_VALUE || value === "") return { type: "noop" };
	if (value === currentTenantId) return { type: "noop" };
	return { type: "switch", tenantId: value };
}

/** Form data submitted to the tenant switch action. */
export function buildTenantFormData(tenantId: string): FormData {
	const formData = new FormData();
	formData.append("tenant_id", tenantId);
	return formData;
}
