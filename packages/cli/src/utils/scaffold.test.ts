import { describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as TOML from "smol-toml";
import { authEnvFromConfig } from "./auth-env";
import { interpolateValue } from "./config";

const templatesDir = join(__dirname, "..", "..", "templates");

const scaffoldedFiles = [
	"auth/identity.schema.json",
	"auth/oidc/google.jsonnet",
	"auth/oidc/github.jsonnet",
	"auth/oidc/apple.jsonnet",
	"auth/oidc/microsoft.jsonnet",
	"email/auth/verification/valid/email.subject.gotmpl",
	"email/auth/verification/valid/email.body.gotmpl",
	"email/auth/verification/valid/email.body.plaintext.gotmpl",
	"email/auth/verification/invalid/email.subject.gotmpl",
	"email/auth/recovery/valid/email.subject.gotmpl",
	"email/auth/recovery/invalid/email.subject.gotmpl",
];

describe("project scaffold", () => {
	test("includes the auth schema, OIDC mappers, and courier templates", () => {
		for (const file of scaffoldedFiles) {
			expect(existsSync(join(templatesDir, file))).toBe(true);
		}
	});

	test("identity schema keeps email and name traits", async () => {
		const schema = JSON.parse(
			await Bun.file(join(templatesDir, "auth", "identity.schema.json")).text(),
		) as {
			properties?: {
				traits?: {
					properties?: Record<string, unknown>;
					required?: string[];
				};
			};
		};
		const traits = schema.properties?.traits;
		expect(traits?.properties?.email).toBeDefined();
		expect(traits?.properties?.name).toBeDefined();
		expect(traits?.required).toEqual(["email", "name"]);
	});

	test("scaffolded omnibase.toml wires auth files and validates", async () => {
		const root = mkdtempSync(join(tmpdir(), "omni-scaffold-"));
		try {
			cpSync(templatesDir, join(root, "omnibase"), { recursive: true });
			const parsed = TOML.parse(
				await Bun.file(join(root, "omnibase", "omnibase.toml")).text(),
			) as Record<string, unknown>;
			const config = interpolateValue(parsed, {
				COOKIE_SECRET: "0123456789abcdef",
				CIPHER_SECRET: "0123456789abcdef0123456789abcdef",
			}) as { auth?: Record<string, unknown> };

			const env = authEnvFromConfig(config.auth ?? {}, { projectRoot: root });
			expect(env.IDENTITY_SCHEMAS).toStartWith(
				'[{"id":"default","url":"base64://',
			);
			expect(
				env.COURIER_TEMPLATES_VERIFICATION_CODE_VALID_EMAIL_SUBJECT,
			).toStartWith("base64://");
			expect(env.SELFSERVICE_METHODS_PASSWORD_ENABLED).toBe("true");
			expect(env.SELFSERVICE_METHODS_CODE_ENABLED).toBe("true");
			expect(env.SELFSERVICE_FLOWS_LOGIN_UI_URL).toBe(
				"http://127.0.0.1:3000/auth/login",
			);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
});
