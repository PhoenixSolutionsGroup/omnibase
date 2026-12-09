import { describe, expect, test } from "bun:test";
import versionData from "../content/versions.json";
import { resolveRedirect } from "./redirects";

const versions = versionData as Record<
	"api" | "cli" | "nextjs" | "react" | "shadcn",
	string
>;

const resolve = (
	path: string,
	aliases?: Record<string, Record<string, string>>,
) => resolveRedirect(path, aliases, versions);

describe("resolveRedirect", () => {
	test("sends root and section landings to their first page", () => {
		expect(resolve("/")).toBe("/guides/quickstart");
		expect(resolve("/guides/")).toBe("/guides/quickstart");
		expect(resolve("/concepts")).toBe("/concepts/tenants");
	});

	test("strips the legacy /docs prefix and maps removed pages", () => {
		expect(resolve("/docs")).toBe("/guides/quickstart");
		expect(resolve("/docs/guides/stripe")).toBe("/guides/stripe");
		expect(resolve("/guides/email-templates")).toBe(
			"/guides/configuration#auth",
		);
		expect(resolve("/guides/multi-tenancy/rbac/roles")).toBe(
			"/guides/rbac/roles",
		);
		expect(resolve("/guides/stripe/testing")).toBe(
			"/guides/stripe/webhooks#testing-webhooks",
		);
	});

	test("serves section landing pages without redirecting", () => {
		expect(resolve("/cli")).toBeNull();
		expect(resolve("/api/")).toBeNull();
	});

	test("pins unversioned section paths to the latest version", () => {
		expect(resolve("/cli/db/migrate")).toBe(`/cli/${versions.cli}/db/migrate`);
		expect(resolve("/api/storage/uploadFile/")).toBe(
			`/api/${versions.api}/storage/uploadFile`,
		);
	});

	test("resolves the latest alias", () => {
		expect(resolve("/nextjs/latest")).toBe(`/nextjs/${versions.nextjs}`);
		expect(resolve("/shadcn/latest/foo")).toBe(
			`/shadcn/${versions.shadcn}/foo`,
		);
	});

	test("maps legacy reference paths", () => {
		expect(resolve("/reference")).toBe("/overview");
		expect(resolve("/reference/sdk")).toBe("/shadcn");
		expect(resolve("/reference/api/v1/auth/whoAmI")).toBe(
			`/api/${versions.api}/auth/whoAmI`,
		);
		expect(resolve("/reference/cli/start")).toBe(`/cli/${versions.cli}/start`);
		expect(resolve("/reference/sdk/react")).toBe(`/react/${versions.react}`);
		expect(resolve("/components/button")).toBe(
			`/shadcn/${versions.shadcn}/button`,
		);
	});

	test("leaves explicit versions and unknown paths alone", () => {
		expect(resolve("/cli/0.11/start")).toBeNull();
		expect(resolve(`/api/${versions.api}`)).toBeNull();
		expect(resolve("/guides/quickstart")).toBeNull();
		expect(resolve("/nope")).toBeNull();
	});

	test("redirects patch versions to the matching minor docs", () => {
		expect(resolve("/cli/0.14.0/start")).toBe("/cli/0.14/start");
		expect(resolve("/api/0.25.2/auth/getSession/")).toBe(
			"/api/0.25/auth/getSession",
		);
		expect(resolve("/api/0.25/auth/getSession")).toBeNull();
	});

	test("redirects collapsed versions to the version that replaced them", () => {
		const aliases = { nextjs: { "0.8": "0.10", "0.9": "0.10" } };
		expect(resolve("/nextjs/0.9/Auth/functions", aliases)).toBe(
			"/nextjs/0.10/Auth/functions",
		);
		expect(resolve("/nextjs/0.8", aliases)).toBe("/nextjs/0.10");
		expect(resolve("/nextjs/0.10/Auth", aliases)).toBeNull();
		expect(resolve("/cli/0.9/start", aliases)).toBeNull();
	});

	test("redirects per-route fallbacks only for omitted pages", () => {
		const fallbacks = { api: { "0.23": { "auth/getSession": "0.22" } } };
		expect(
			resolveRedirect("/api/0.23/auth/getSession", {}, versions, fallbacks),
		).toBe("/api/0.22/auth/getSession");
		expect(
			resolveRedirect("/api/0.23/auth/getSession/", {}, versions, fallbacks),
		).toBe("/api/0.22/auth/getSession");
		expect(
			resolveRedirect(
				"/llms.mdx/api/0.23/auth/getSession.md",
				{},
				versions,
				fallbacks,
			),
		).toBe("/llms.mdx/api/0.22/auth/getSession.md");
		expect(
			resolveRedirect(
				"/og/docs/api/0.23/auth/getSession/image.png",
				{},
				versions,
				fallbacks,
			),
		).toBe("/og/docs/api/0.22/auth/getSession/image.png");
		expect(
			resolveRedirect("/api/0.23/storage/uploadFile", {}, versions, fallbacks),
		).toBeNull();
	});

	test("redirects omitted tag index pages", () => {
		const fallbacks = { api: { "0.23": { auth: "0.22" } } };
		expect(resolveRedirect("/api/0.23/auth", {}, versions, fallbacks)).toBe(
			"/api/0.22/auth",
		);
		expect(resolveRedirect("/api/0.23/auth/", {}, versions, fallbacks)).toBe(
			"/api/0.22/auth",
		);
		expect(
			resolveRedirect("/llms.mdx/api/0.23/auth.md", {}, versions, fallbacks),
		).toBe("/llms.mdx/api/0.22/auth.md");
	});

	test("version aliases take precedence over page fallbacks", () => {
		const fallbacks = { api: { "0.23": { "auth/getSession": "0.22" } } };
		const collapsed = { api: { "0.23": "0.21" } };
		expect(
			resolveRedirect(
				"/api/0.23/auth/getSession",
				collapsed,
				versions,
				fallbacks,
			),
		).toBe("/api/0.21/auth/getSession");
	});

	test("redirects collapsed versions for llms and og assets", () => {
		const aliases = { api: { "0.21": "0.22" } };
		expect(resolve("/llms.mdx/api/0.21/auth/getSession.md", aliases)).toBe(
			"/llms.mdx/api/0.22/auth/getSession.md",
		);
		expect(
			resolve("/og/docs/api/0.21/auth/getSession/image.png", aliases),
		).toBe("/og/docs/api/0.22/auth/getSession/image.png");
		expect(resolve("/llms-full.txt", aliases)).toBeNull();
	});
});
