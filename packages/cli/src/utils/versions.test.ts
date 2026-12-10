import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
	fetchLatestVersions,
	latestSemverTag,
	pinVersionsInToml,
} from "./versions";

const template = readFileSync(
	join(__dirname, "..", "..", "templates", "omnibase.toml"),
	"utf-8",
);

test("latestSemverTag picks the highest numeric version and ignores other tags", () => {
	expect(
		latestSemverTag(["latest", "0.9.0", "0.10.0", "0.10.0-rc.1", "0.2.11"]),
	).toBe("0.10.0");
});

test("latestSemverTag returns null without semver tags", () => {
	expect(latestSemverTag(["latest", "main"])).toBeNull();
});

test("latestSemverTag accepts v-prefixed tags", () => {
	expect(latestSemverTag(["latest", "v25.3.0", "v25.4.0"])).toBe("v25.4.0");
});

test("fetchLatestVersions resolves the API image from GHCR tags", async () => {
	const tags: Record<string, string[]> = {
		"omnibase-tech/api": ["0.21.0", "latest"],
	};
	const fakeFetch = async (url: string) => {
		if (url.startsWith("https://ghcr.io/token")) {
			return new Response(JSON.stringify({ token: "test-token" }));
		}
		const imagePath = url.split("/v2/")[1].split("/tags/list")[0];
		return new Response(JSON.stringify({ tags: tags[imagePath] }));
	};

	expect(await fetchLatestVersions(fakeFetch)).toEqual({
		api: "0.21.0",
	});
});

test("fetchLatestVersions omits services that fail to resolve", async () => {
	const fakeFetch = async (url: string) => {
		if (url.startsWith("https://ghcr.io/")) throw new Error("offline");
		return new Response(JSON.stringify({ tags: [] }));
	};

	expect(await fetchLatestVersions(fakeFetch)).toEqual({});
});

test("pinVersionsInToml uncomments the template [versions] block with the given tags", () => {
	const out = pinVersionsInToml(template, {
		auth: "v25.4.0",
		api: "0.21.0",
		perm: "v25.4.0",
	});

	expect(out).toContain(
		'[versions]\nauth = "v25.4.0"\napi = "0.21.0"\nperm = "v25.4.0"',
	);
	expect(out).not.toContain("# [versions]");
	expect(Bun.TOML.parse(out)).toMatchObject({
		versions: { auth: "v25.4.0", api: "0.21.0", perm: "v25.4.0" },
	});
});

test("pinVersionsInToml leaves the file unchanged without versions", () => {
	expect(pinVersionsInToml(template, {})).toBe(template);
});
