import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	DEFAULT_PLATFORM_REQUIREMENTS,
	fetchLatestApiVersion,
	fetchPlatformRequirements,
	loadPlatformRequirements,
	resolveApiVersion,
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

describe("fetchLatestApiVersion", () => {
	test("picks the newest api tag", async () => {
		const fakeFetch = async () =>
			new Response(
				JSON.stringify([
					{ ref: "refs/tags/api-v0.10.0" },
					{ ref: "refs/tags/api-v0.25.2" },
					{ ref: "refs/tags/api-v0.25.1" },
					{ ref: "refs/tags/cli-v9.9.9" },
				]),
			);
		expect(await fetchLatestApiVersion(fakeFetch)).toBe("0.25.2");
	});

	test("ignores non-semver api tags", async () => {
		const fakeFetch = async () =>
			new Response(
				JSON.stringify([
					{ ref: "refs/tags/api-vlatest" },
					{ ref: "refs/tags/api-v0.1.0-rc.1" },
					{ ref: "refs/tags/api-v0.1.0" },
				]),
			);
		expect(await fetchLatestApiVersion(fakeFetch)).toBe("0.1.0");
	});

	test("returns null when GitHub is unavailable", async () => {
		const notOk = async () => new Response("", { status: 500 });
		const offline = async () => {
			throw new Error("offline");
		};
		expect(await fetchLatestApiVersion(notOk)).toBeNull();
		expect(await fetchLatestApiVersion(offline)).toBeNull();
	});
});

describe("resolveApiVersion", () => {
	test("keeps pinned versions without querying GitHub", async () => {
		let called = false;
		const fakeFetch = async () => {
			called = true;
			return new Response("[]");
		};
		expect(await resolveApiVersion("0.24.0", fakeFetch)).toBe("0.24.0");
		expect(called).toBe(false);
	});

	test("resolves latest to the newest api tag", async () => {
		const fakeFetch = async () =>
			new Response(JSON.stringify([{ ref: "refs/tags/api-v0.25.2" }]));
		expect(await resolveApiVersion("latest", fakeFetch)).toBe("0.25.2");
	});

	test("falls back to latest when the tag lookup fails", async () => {
		const fakeFetch = async () => new Response("", { status: 502 });
		expect(await resolveApiVersion("latest", fakeFetch)).toBe("latest");
	});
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

test("loadPlatformRequirements does not cache the latest alias", async () => {
	const cacheDir = mkdtempSync(join(tmpdir(), "omni-req-latest-"));
	try {
		const fakeFetch = async () => new Response("", { status: 404 });
		await loadPlatformRequirements(
			"latest",
			{ api: "latest" },
			fakeFetch,
			cacheDir,
		);
		expect(existsSync(join(cacheDir, "latest.json"))).toBe(false);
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
