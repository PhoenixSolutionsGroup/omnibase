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

test("fetchLatestVersions resolves each service from Docker Hub tags", async () => {
	const tags: Record<string, string[]> = {
		"phoenixsolutionsgroup/omnibase-auth": ["latest", "0.4.4", "0.5.0"],
		"phoenixsolutionsgroup/omnibase-api": ["0.21.0", "latest"],
		"oryd/keto": ["latest", "v25.3.0", "v25.4.0"],
	};
	const fakeFetch = async (url: string) => {
		const repo = url.split("/repositories/")[1].split("/tags")[0];
		return new Response(
			JSON.stringify({ results: tags[repo].map((name) => ({ name })) }),
		);
	};

	expect(await fetchLatestVersions(fakeFetch)).toEqual({
		auth: "0.5.0",
		api: "0.21.0",
		perm: "v25.4.0",
	});
});

test("fetchLatestVersions omits services that fail to resolve", async () => {
	const fakeFetch = async (url: string) => {
		if (url.includes("omnibase-api")) throw new Error("offline");
		if (url.includes("omnibase-auth")) return new Response("", { status: 500 });
		return new Response(JSON.stringify({ results: [{ name: "v25.4.0" }] }));
	};

	expect(await fetchLatestVersions(fakeFetch)).toEqual({ perm: "v25.4.0" });
});

test("pinVersionsInToml uncomments the template [versions] block with the given tags", () => {
	const out = pinVersionsInToml(template, {
		auth: "0.5.0",
		api: "0.21.0",
		perm: "v25.4.0",
	});

	expect(out).toContain(
		'[versions]\nauth = "0.5.0"\napi = "0.21.0"\nperm = "v25.4.0"',
	);
	expect(out).not.toContain("# [versions]");
	expect(Bun.TOML.parse(out)).toMatchObject({
		versions: { auth: "0.5.0", api: "0.21.0", perm: "v25.4.0" },
	});
});

test("pinVersionsInToml leaves the file unchanged without versions", () => {
	expect(pinVersionsInToml(template, {})).toBe(template);
});
