import { expect, test } from "bun:test";
import {
	buildTenantFormData,
	buildTenantOptions,
	CREATE_TENANT_VALUE,
	resolveTenantSelection,
	TENANT_SEPARATOR_VALUE,
} from "./tenant-switcher";

const tenants = [
	{ id: "t1", name: "Acme" },
	{ id: "t2", name: "Globex" },
];

test("buildTenantOptions maps tenants to options", () => {
	expect(
		buildTenantOptions({ tenants, canCreate: false, createLabel: "New" }),
	).toEqual([
		{ value: "t1", label: "Acme" },
		{ value: "t2", label: "Globex" },
	]);
});

test("buildTenantOptions appends a separator and the create option", () => {
	const options = buildTenantOptions({
		tenants,
		canCreate: true,
		createLabel: "Create Tenant",
	});
	expect(options.slice(-2)).toEqual([
		{ value: TENANT_SEPARATOR_VALUE, label: "──────────", disabled: true },
		{ value: CREATE_TENANT_VALUE, label: "Create Tenant" },
	]);
});

test("resolveTenantSelection recognises create", () => {
	expect(resolveTenantSelection(CREATE_TENANT_VALUE, "t1")).toEqual({
		type: "create",
	});
});

test("resolveTenantSelection ignores the current tenant, separator and empty value", () => {
	expect(resolveTenantSelection("t1", "t1")).toEqual({ type: "noop" });
	expect(resolveTenantSelection(TENANT_SEPARATOR_VALUE, "t1")).toEqual({
		type: "noop",
	});
	expect(resolveTenantSelection("", "t1")).toEqual({ type: "noop" });
});

test("resolveTenantSelection switches to another tenant", () => {
	expect(resolveTenantSelection("t2", "t1")).toEqual({
		type: "switch",
		tenantId: "t2",
	});
	expect(resolveTenantSelection("t2")).toEqual({
		type: "switch",
		tenantId: "t2",
	});
});

test("buildTenantFormData carries tenant_id", () => {
	expect(buildTenantFormData("t2").get("tenant_id")).toBe("t2");
});
