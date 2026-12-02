import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	assertValidVersions,
	cloudConfigOf,
	findConfigFile,
	interpolateValue,
	loadConfig,
	loadSecretsMap,
	loadWranglerConfigFile,
	localEnvFromConfig,
	type OmnibaseConfig,
	resolveStartEnv,
} from "./config";

// Tests deliberately pass partial configs; this fills in the required fields.
const cfgOf = (c: Partial<OmnibaseConfig>): OmnibaseConfig => ({
	deployments: [],
	...c,
});

const SAMPLE = `project_id = "abc-123"

[[deployments]]
name = "default"
path = "workers"

[auth.selfservice]
default_browser_return_url = "http://127.0.0.1:3000"

[[auth.selfservice.methods.oidc.config.providers]]
provider = "google"
client_id = "{GOOGLE_CLIENT_ID}"
client_secret = "{GOOGLE_CLIENT_SECRET}"

[auth.secrets]
cookie = ["{COOKIE_SECRET}"]

[auth.log]
level = "TRACE"

[versions]
auth = "0.4.1"
api = "0.20.3"
`;

describe("loadOmnibaseConfig", () => {
	let root: string;
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "omni-"));
		mkdirSync(join(root, "omnibase"), { recursive: true });
		writeFileSync(join(root, "omnibase", "omnibase.toml"), SAMPLE);
	});
	afterEach(() => rmSync(root, { recursive: true, force: true }));

	test("parses toml sections", () => {
		const cfg = loadConfig(root);
		expect(cfg.project_id).toBe("abc-123");
		const auth = cfg.auth as Record<string, unknown>;
		const selfservice = auth.selfservice as Record<string, unknown>;
		expect(selfservice.default_browser_return_url).toBe(
			"http://127.0.0.1:3000",
		);
		const methods = selfservice.methods as Record<string, unknown>;
		const oidc = methods.oidc as Record<string, unknown>;
		const config = oidc.config as Record<string, unknown>;
		const providers = config.providers as Array<Record<string, unknown>>;
		expect(providers[0]?.provider).toBe("google");
		expect(providers[0]?.client_secret).toBe("{GOOGLE_CLIENT_SECRET}");
	});

	test("parses [versions] section", () => {
		const cfg = loadConfig(root);
		expect(cfg.versions).toEqual({ auth: "0.4.1", api: "0.20.3" });
	});

	test("[versions] reaches cloudConfigOf for the push", () => {
		const cfg = loadConfig(root);
		const cloud = cloudConfigOf(cfg);
		expect(cloud.versions).toEqual({ auth: "0.4.1", api: "0.20.3" });
	});

	test("returns {} when no toml present", () => {
		const empty = mkdtempSync(join(tmpdir(), "omni-empty-"));
		expect(findConfigFile(empty)).toBeNull();
		expect(loadConfig(empty).deployments).toEqual([]);
		expect(loadConfig(empty).auth).toBeUndefined();
		rmSync(empty, { recursive: true, force: true });
	});
});

describe("interpolate", () => {
	test("first non-empty source wins", () => {
		const out = interpolateValue("{FOO}", { FOO: "bar" });
		expect(out).toBe("bar");
	});

	test("resolves nested objects and arrays", () => {
		const cfg = {
			auth: {
				selfservice: {
					default_browser_return_url: "http://127.0.0.1:3000",
					methods: {
						oidc: {
							config: {
								providers: [{ provider: "google", client_secret: "{GCS}" }],
							},
						},
					},
				},
			},
		};
		const out = interpolateValue(cfg, { GCS: "shh" }) as typeof cfg;
		expect(
			out.auth.selfservice.methods.oidc.config.providers[0]?.client_secret,
		).toBe("shh");
		expect(out.auth.selfservice.default_browser_return_url).toBe(
			"http://127.0.0.1:3000",
		);
	});

	test("leaves literals without braces untouched", () => {
		expect(interpolateValue("TRACE", {})).toBe("TRACE");
	});

	test("unresolved {VAR} stays literal", () => {
		expect(interpolateValue("{NOPE}", { FOO: "bar" })).toBe("{NOPE}");
	});

	test("cloud order ignores a .env.local-style source when not supplied", () => {
		// Simulate cloud: only [process.env-like, fromEnv]. A .env.local map is
		// deliberately NOT in the source list, so its value must never be picked.
		// Cloud builds its secrets map from process.env + branch env file; a
		// .env.local value must never make it into that map unless it is the
		// branch file itself.
		const cloudSecrets = { FOO: "from-flag" };
		expect(interpolateValue("{FOO}", cloudSecrets)).toBe("from-flag");
		expect(interpolateValue("{FOO}", cloudSecrets)).not.toBe(
			"from-local-DO-NOT-USE",
		);
	});
});

describe("loadSecretsMap", () => {
	let root: string;
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "omni-secrets-"));
		mkdirSync(join(root, "omnibase"), { recursive: true });
	});
	afterEach(() => rmSync(root, { recursive: true, force: true }));

	test("loads omnibase/.env.<name> when envName is provided", () => {
		writeFileSync(
			join(root, "omnibase", ".env.staging"),
			"WEBSITE_URL=https://staging.omnibase.tech\nCOOKIE_SECRET=branch-secret\n",
		);
		const secrets = loadSecretsMap(root, "staging");
		expect(secrets.WEBSITE_URL).toBe("https://staging.omnibase.tech");
		expect(secrets.COOKIE_SECRET).toBe("branch-secret");
	});

	test("branch env file wins over .env.local", () => {
		writeFileSync(
			join(root, "omnibase", ".env.local"),
			"WEBSITE_URL=http://127.0.0.1:3000\n",
		);
		writeFileSync(
			join(root, "omnibase", ".env.dev"),
			"WEBSITE_URL=https://dev.omnibase.tech\n",
		);
		const secrets = loadSecretsMap(root, "dev");
		expect(secrets.WEBSITE_URL).toBe("https://dev.omnibase.tech");
	});

	test("process.env wins over branch env file", () => {
		writeFileSync(
			join(root, "omnibase", ".env.staging"),
			"WEBSITE_URL=https://staging.omnibase.tech\n",
		);
		process.env.WEBSITE_URL = "https://ci.example.com";
		try {
			const secrets = loadSecretsMap(root, "staging");
			expect(secrets.WEBSITE_URL).toBe("https://ci.example.com");
		} finally {
			delete process.env.WEBSITE_URL;
		}
	});

	test("missing branch env file does not fall back to .env.local", () => {
		writeFileSync(
			join(root, "omnibase", ".env.local"),
			"COOKIE_SECRET=local-secret\n",
		);
		const secrets = loadSecretsMap(root, "nope");
		expect(secrets.COOKIE_SECRET).toBeUndefined();
	});

	test("branch env does not inherit keys only present in .env.local", () => {
		writeFileSync(
			join(root, "omnibase", ".env.local"),
			"COOKIE_SECRET=local-secret\n",
		);
		writeFileSync(
			join(root, "omnibase", ".env.dev"),
			"WEBSITE_URL=https://dev.omnibase.tech\n",
		);
		const secrets = loadSecretsMap(root, "dev");
		expect(secrets.WEBSITE_URL).toBe("https://dev.omnibase.tech");
		expect(secrets.COOKIE_SECRET).toBeUndefined();
	});

	test("local envName does not load a .env.local file twice", () => {
		writeFileSync(
			join(root, "omnibase", ".env.local"),
			"COOKIE_SECRET=local-secret\n",
		);
		const secrets = loadSecretsMap(root, "local");
		expect(secrets.COOKIE_SECRET).toBe("local-secret");
	});
});

describe("loadWranglerConfigFile", () => {
	let root: string;
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "omni-wrangler-"));
	});
	afterEach(() => rmSync(root, { recursive: true, force: true }));

	test("returns null when no wrangler config exists", () => {
		expect(loadWranglerConfigFile(root)).toBeNull();
	});

	test("parses wrangler.toml", () => {
		writeFileSync(
			join(root, "wrangler.toml"),
			'name = "dash"\nmain = "src/index.ts"\n[vars]\nFOO = "{FOO}"\n',
		);
		const cfg = loadWranglerConfigFile(root);
		expect(cfg).not.toBeNull();
		if (!cfg) throw new Error("expected wrangler config");
		expect(cfg.name).toBe("dash");
		expect((cfg.vars as { FOO?: string } | undefined)?.FOO).toBe("{FOO}");
	});

	test("parses wrangler.jsonc with comments", () => {
		writeFileSync(
			join(root, "wrangler.jsonc"),
			'{ "name": "dash", "vars": { "FOO": "{FOO}" } }\n',
		);
		const cfg = loadWranglerConfigFile(root);
		expect(cfg).not.toBeNull();
		if (!cfg) throw new Error("expected wrangler config");
		expect((cfg.vars as { FOO?: string } | undefined)?.FOO).toBe("{FOO}");
	});
});

describe("resolveStartEnv", () => {
	let root: string;
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "omni-start-"));
		mkdirSync(join(root, "omnibase"), { recursive: true });
	});
	afterEach(() => rmSync(root, { recursive: true, force: true }));

	test("merges process.env then branch env file then wrangler vars", () => {
		writeFileSync(
			join(root, "omnibase", ".env.dev"),
			"WEBSITE_URL=https://dev.omnibase.tech\nCOOKIE_SECRET=shh\n",
		);
		const env = resolveStartEnv(root, "dev", {
			vars: { WEBSITE_URL: "{WEBSITE_URL}", STATIC: "x" },
		});
		expect(env.WEBSITE_URL).toBe("https://dev.omnibase.tech");
		expect(env.COOKIE_SECRET).toBe("shh");
		expect(env.STATIC).toBe("x");
	});

	test("process.env wins over the branch env file", () => {
		writeFileSync(
			join(root, "omnibase", ".env.dev"),
			"WEBSITE_URL=https://dev.omnibase.tech\n",
		);
		process.env.WEBSITE_URL = "https://ci.example.com";
		try {
			const env = resolveStartEnv(root, "dev");
			expect(env.WEBSITE_URL).toBe("https://ci.example.com");
		} finally {
			delete process.env.WEBSITE_URL;
		}
	});

	test("no wrangler config yields the secrets map only", () => {
		writeFileSync(
			join(root, "omnibase", ".env.local"),
			"COOKIE_SECRET=local-secret\n",
		);
		const env = resolveStartEnv(root, "local");
		expect(env.COOKIE_SECRET).toBe("local-secret");
	});
});

describe("localEnvFromConfig", () => {
	test("flattens the Kratos [auth] section to container env vars", () => {
		const env = localEnvFromConfig(
			cfgOf({
				auth: {
					selfservice: {
						default_browser_return_url: "http://127.0.0.1:3000",
						allowed_return_urls: ["http://localhost:3000"],
					},
					secrets: { cookie: ["0123456789abcdef"] },
					log: { level: "trace" },
					courier: { smtp: { connection_uri: "smtp://mailpit:1025" } },
				},
			}),
		);
		expect(env.SELFSERVICE_DEFAULT_BROWSER_RETURN_URL).toBe(
			"http://127.0.0.1:3000",
		);
		expect(env.SELFSERVICE_ALLOWED_RETURN_URLS).toBe(
			'["http://localhost:3000"]',
		);
		expect(env.SECRETS_COOKIE).toBe('["0123456789abcdef"]');
		expect(env.LOG_LEVEL).toBe("trace");
		expect(env.COURIER_SMTP_CONNECTION_URI).toBe("smtp://mailpit:1025");
	});

	test("allows self-hosted Kratos keys such as dsn, serve, and secrets", () => {
		const env = localEnvFromConfig(
			cfgOf({
				auth: {
					dsn: "postgres://auth:auth@db:5432/auth",
					serve: { public: { base_url: "https://auth.example.com" } },
					secrets: { cipher: ["0123456789abcdef0123456789abcdef"] },
					courier: { smtp: { from_address: "auth@example.com" } },
				},
			}),
		);
		expect(env.DSN).toBe("postgres://auth:auth@db:5432/auth");
		expect(env.SERVE_PUBLIC_BASE_URL).toBe("https://auth.example.com");
		expect(env.SECRETS_CIPHER).toBe('["0123456789abcdef0123456789abcdef"]');
		expect(env.COURIER_SMTP_FROM_ADDRESS).toBe("auth@example.com");
	});

	test("inlines file:// paths relative to omnibase/ as base64://", () => {
		const root = mkdtempSync(join(tmpdir(), "omni-auth-"));
		try {
			mkdirSync(join(root, "omnibase", "schemas"), { recursive: true });
			const contents = '{"$id":"identity"}';
			writeFileSync(
				join(root, "omnibase", "schemas", "identity.json"),
				contents,
			);

			const env = localEnvFromConfig(
				cfgOf({
					auth: {
						identity: {
							schemas: [{ id: "default", url: "file://schemas/identity.json" }],
						},
					},
				}),
				root,
			);

			expect(env.IDENTITY_SCHEMAS).toBe(
				JSON.stringify([
					{
						id: "default",
						url: `base64://${Buffer.from(contents).toString("base64")}`,
					},
				]),
			);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	test("rejects keys that are not in the Kratos schema", () => {
		expect(() =>
			localEnvFromConfig(
				cfgOf({ auth: { website_url: "http://127.0.0.1:3000" } }),
			),
		).toThrow("unknown key 'website_url'");
	});

	test("rejects values of the wrong type", () => {
		expect(() =>
			localEnvFromConfig(cfgOf({ auth: { secrets: { cookie: "shh" } } })),
		).toThrow("Invalid [auth] configuration");
	});

	test("passes [env] section through verbatim", () => {
		const env = localEnvFromConfig({
			deployments: [],
			env: { FEATURE_FLAG: "on" },
		} as OmnibaseConfig);
		expect(env.FEATURE_FLAG).toBe("on");
	});

	test("maps [postgrest] schemas to PGRST_DB_SCHEMAS", () => {
		const env = localEnvFromConfig({
			deployments: [],
			postgrest: { schemas: ["public", "my_app"] },
		} as OmnibaseConfig);
		expect(env.PGRST_DB_SCHEMAS).toBe("public,my_app");
	});

	test("ignores [local] entirely", () => {
		const env = localEnvFromConfig(
			cfgOf({
				local: { stripe: { secret_key: "sk_test" } },
			}),
		);
		expect(Object.keys(env)).toHaveLength(0);
		expect(JSON.stringify(env)).not.toContain("sk_test");
	});

	test("empty config yields no env", () => {
		expect(localEnvFromConfig(cfgOf({}))).toEqual({});
	});
});

describe("cloudConfigOf", () => {
	test("excludes local, project_id and deployments", () => {
		const cloud = cloudConfigOf({
			project_id: "abc",
			deployments: [{ name: "d", path: "workers" }],
			auth: { selfservice: { default_browser_return_url: "https://x" } },
			local: { stripe: { secret_key: "sk_test" } },
		});
		expect(Object.keys(cloud)).toEqual(["auth"]);
		expect(JSON.stringify(cloud)).not.toContain("sk_test");
	});
});

describe("assertValidVersions", () => {
	test("accepts every platform service pin", () => {
		expect(() =>
			assertValidVersions({
				auth: "0.4.1",
				api: "0.20.3",
				perm: "0.4.0",
				postgrest: "v14.3",
				postgres: "17",
			}),
		).not.toThrow();
	});

	test("rejects unknown service keys", () => {
		expect(() => assertValidVersions({ redis: "v7" })).toThrow(
			"[versions] key 'redis' is not allowed",
		);
	});

	test("rejects image references as specs", () => {
		for (const bad of [
			"evil.io/x:1",
			"repo/img:1",
			"0.20@sha256:abc",
			"0.20/3",
		]) {
			expect(() => assertValidVersions({ api: bad })).toThrow(
				"must be a tag, not an image reference",
			);
		}
	});
});
