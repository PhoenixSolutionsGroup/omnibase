import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	DEFAULT_PLATFORM_REQUIREMENTS,
	fetchPlatformRequirements,
	loadPlatformRequirements,
	resolveEffectiveVersions,
} from "./platform-requirements";

describe("resolveEffectiveVersions", () => {
	test("uses the API requirements when the user only pins api", () => {
		expect(
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			),
		).toEqual({
			api: "0.24.0",
			auth: "v25.4.0",
			perm: "v25.4.0",
			postgrest: "v14.3",
			postgres: "17",
		});
	});

	test("accepts an explicit pin that matches the requirement", () => {
		expect(
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0", auth: "v25.4.0", postgrest: "v14.3" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			),
		).toMatchObject({ auth: "v25.4.0", postgrest: "v14.3" });
	});

	test("accepts a postgres minor/patch pin within the supported major", () => {
		expect(
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0", postgres: "17.5" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			).postgres,
		).toBe("17.5");
	});

	test("rejects a pin the API does not support", () => {
		expect(() =>
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0", auth: "v25.5.0" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			),
		).toThrow("requires auth v25.4.0");
	});

	test("rejects a postgres major the API does not support", () => {
		expect(() =>
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0", postgres: "18" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			),
		).toThrow("requires postgres 17");
	});

	test("treats latest as omitted and uses the API requirement", () => {
		expect(
			resolveEffectiveVersions(
				"0.24.0",
				{ api: "0.24.0", auth: "latest" },
				DEFAULT_PLATFORM_REQUIREMENTS,
			).auth,
		).toBe("v25.4.0");
	});

	test("requires an api pin", () => {
		expect(() =>
			resolveEffectiveVersions("", {}, DEFAULT_PLATFORM_REQUIREMENTS),
		).toThrow("[versions] api is required");
	});
});

test("fetchPlatformRequirements reads the manifest for the API release tag", async () => {
	let requested = "";
	const fakeFetch = async (url: string) => {
		requested = url;
		return new Response(
			JSON.stringify({
				services: { auth: { image: "oryd/kratos", version: "v25.4.0" } },
			}),
		);
	};

	const requirements = await fetchPlatformRequirements("0.24.0", fakeFetch);
	expect(requested).toContain(
		"/PhoenixSolutionsGroup/omnibase/api-v0.24.0/apps/api/requirements/platform.json",
	);
	expect(requirements?.services.auth.version).toBe("v25.4.0");
});

test("fetchPlatformRequirements returns null when the release has no manifest", async () => {
	const fakeFetch = async () => new Response("", { status: 404 });
	expect(await fetchPlatformRequirements("0.0.0", fakeFetch)).toBeNull();
});

test("loadPlatformRequirements falls back to built-in defaults", async () => {
	const cacheDir = mkdtempSync(join(tmpdir(), "omni-req-cache-"));
	try {
		const fakeFetch = async () => new Response("", { status: 404 });
		const resolved = await loadPlatformRequirements(
			"0.24.0",
			{ api: "0.24.0" },
			fakeFetch,
			cacheDir,
		);
		expect(resolved.requirements).toEqual(DEFAULT_PLATFORM_REQUIREMENTS);
		expect(resolved.versions.auth).toBe("v25.4.0");
	} finally {
		rmSync(cacheDir, { recursive: true, force: true });
	}
});

test("loadPlatformRequirements works offline after a cached fetch", async () => {
	const cacheDir = mkdtempSync(join(tmpdir(), "omni-req-offline-"));
	try {
		const manifest = {
			services: {
				auth: { image: "oryd/kratos", version: "v25.4.0" },
				permissions: { image: "oryd/keto", version: "v25.4.0" },
				postgrest: { image: "postgrest/postgrest", version: "v14.3" },
				postgres: { image: "ghcr.io/cloudnative-pg/postgresql", version: "17" },
			},
		};
		await loadPlatformRequirements(
			"0.24.0",
			{ api: "0.24.0" },
			async () => new Response(JSON.stringify(manifest)),
			cacheDir,
		);

		const offline = async () => {
			throw new Error("offline");
		};
		const resolved = await loadPlatformRequirements(
			"0.24.0",
			{ api: "0.24.0" },
			offline,
			cacheDir,
		);
		expect(resolved.requirements).toEqual(manifest);
		expect(resolved.versions.auth).toBe("v25.4.0");
	} finally {
		rmSync(cacheDir, { recursive: true, force: true });
	}
});
