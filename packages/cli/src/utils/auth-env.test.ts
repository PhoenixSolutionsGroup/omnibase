import { describe, expect, test } from "bun:test";
import { authEnvFromConfig, MAX_AUTH_ENV_VALUE_BYTES } from "./auth-env";

describe("authEnvFromConfig", () => {
	test("emits one env var per courier template instead of a single blob", () => {
		const env = authEnvFromConfig({
			courier: {
				templates: {
					recovery_code: {
						valid: {
							email: {
								subject: "https://example.com/subject.gotmpl",
								body: {
									plaintext: "https://example.com/body.plaintext.gotmpl",
									html: "https://example.com/body.html.gotmpl",
								},
							},
						},
					},
				},
			},
		});

		expect(env.COURIER_TEMPLATES_RECOVERY_CODE_VALID_EMAIL_SUBJECT).toBe(
			"https://example.com/subject.gotmpl",
		);
		expect(env.COURIER_TEMPLATES_RECOVERY_CODE_VALID_EMAIL_BODY_PLAINTEXT).toBe(
			"https://example.com/body.plaintext.gotmpl",
		);
		expect(env.COURIER_TEMPLATES_RECOVERY_CODE_VALID_EMAIL_BODY_HTML).toBe(
			"https://example.com/body.html.gotmpl",
		);
		expect(env.COURIER_TEMPLATES).toBeUndefined();
	});

	test("serializes arrays and objects as JSON", () => {
		const env = authEnvFromConfig({
			secrets: { cookie: ["0123456789abcdef", "fedcba9876543210"] },
			courier: { smtp: { headers: { "X-Tenant": "t1" } } },
		});

		expect(env.SECRETS_COOKIE).toBe('["0123456789abcdef","fedcba9876543210"]');
		expect(env.COURIER_SMTP_HEADERS).toBe('{"X-Tenant":"t1"}');
	});

	test("leaves absolute file:// paths for container-local files", () => {
		const env = authEnvFromConfig({
			identity: {
				schemas: [
					{
						id: "default",
						url: "file:///etc/config/auth/identity.schema.json",
					},
				],
			},
		});

		expect(env.IDENTITY_SCHEMAS).toBe(
			'[{"id":"default","url":"file:///etc/config/auth/identity.schema.json"}]',
		);
	});

	test("errors when a single env var exceeds the size limit", () => {
		expect(() =>
			authEnvFromConfig({
				courier: {
					templates: {
						verification_code: {
							valid: {
								email: {
									subject: "x".repeat(MAX_AUTH_ENV_VALUE_BYTES + 1),
								},
							},
						},
					},
				},
			}),
		).toThrow("must stay under 100 KB");
	});

	test("warns when the total env size approaches container limits", () => {
		const warnings: string[] = [];
		const blob = "x".repeat(55 * 1024);
		const email = {
			subject: blob,
			body: { plaintext: blob, html: blob },
		};

		authEnvFromConfig(
			{
				courier: {
					templates: {
						recovery: { valid: { email } },
						recovery_code: { valid: { email } },
						verification: { valid: { email } },
						verification_code: { valid: { email } },
						registration_code: { valid: { email } },
						login_code: { valid: { email } },
					},
				},
			},
			{ warn: (message) => warnings.push(message) },
		);

		expect(warnings.some((warning) => warning.includes("over 900 KB"))).toBe(
			true,
		);
	});
});
