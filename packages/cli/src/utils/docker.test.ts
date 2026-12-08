import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildVersionsOverrideCompose } from "./docker";

test("builds override compose pinning the declared images", () => {
	const root = mkdtempSync(join(tmpdir(), "omni-ovr-"));
	try {
		const overridePath = buildVersionsOverrideCompose(root, {
			auth: "v25.4.0",
			api: "0.20.3",
			perm: "v25.4.0",
			postgrest: "v14.3",
			postgres: "17",
		});

		expect(overridePath).not.toBeNull();
		if (!overridePath) throw new Error("expected override path");
		const body = readFileSync(overridePath, "utf-8");
		expect(body).toContain("  auth:\n    image: oryd/kratos:v25.4.0");
		expect(body).toContain("  auth-migrate:\n    image: oryd/kratos:v25.4.0");
		expect(body).toContain(
			"  rest-api:\n    image: phoenixsolutionsgroup/omnibase-api:0.20.3",
		);
		expect(body).toContain(
			"  db-migrate:\n    image: phoenixsolutionsgroup/omnibase-api:0.20.3",
		);
		expect(body).toContain("  permissions:\n    image: oryd/keto:v25.4.0");
		expect(body).toContain(
			"  permissions-migrate:\n    image: oryd/keto:v25.4.0",
		);
		expect(body).toContain(
			"  postgrest:\n    image: postgrest/postgrest:v14.3",
		);
		expect(body).toContain("  postgres:\n    image: postgres:17-alpine");
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test("returns null when nothing to override", () => {
	const root = mkdtempSync(join(tmpdir(), "omni-null-"));
	try {
		expect(buildVersionsOverrideCompose(root, {})).toBeNull();
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
