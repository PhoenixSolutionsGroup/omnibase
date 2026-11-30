import * as fs from "node:fs";
import * as path from "node:path";
import Ajv, { type ErrorObject, type ValidateFunction } from "ajv";
import kratosSchema from "../schemas/kratos-config.v25.4.0.schema.json";
import kratosTracingSchema from "../schemas/kratos-tracing-config.v25.4.0.schema.json";

export const KRATOS_CONFIG_SCHEMA_VERSION = "v25.4.0";
export const MAX_AUTH_ENV_VALUE_BYTES = 100 * 1024;
export const MAX_AUTH_ENV_TOTAL_BYTES = 900 * 1024;

const BASE_KRATOS_CONFIG: Record<string, unknown> = {
	dsn: "memory",
	selfservice: {
		default_browser_return_url: "http://localhost:3000",
	},
	identity: {
		default_schema_id: "default",
		schemas: [
			{
				id: "default",
				url: "file:///etc/config/auth/identity.schema.json",
			},
		],
	},
};

export interface AuthEnvOptions {
	projectRoot?: string;
	warn?: (message: string) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clone<T>(value: T): T {
	return value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T);
}

function unique(values: unknown[]): unknown[] {
	const seen = new Set<string>();
	const out: unknown[] = [];
	for (const value of values) {
		const key = JSON.stringify(value);
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(value);
	}
	return out;
}

function mergeValue(base: unknown, override: unknown): unknown {
	if (Array.isArray(base) && Array.isArray(override)) {
		return unique([...base, ...override]);
	}
	if (isRecord(base) && isRecord(override)) {
		return mergeConfig(base, override);
	}
	return override;
}

function mergeConfig(
	base: Record<string, unknown>,
	override: Record<string, unknown>,
): Record<string, unknown> {
	const out: Record<string, unknown> = { ...base };
	for (const [key, value] of Object.entries(override)) {
		const current = out[key];
		out[key] =
			current === undefined ? clone(value) : mergeValue(current, value);
	}
	return out;
}

function inlineFileUrls(value: unknown, baseDir: string): unknown {
	if (typeof value === "string") {
		if (!value.startsWith("file://")) return value;
		const raw = decodeURIComponent(value.slice("file://".length));
		if (raw.startsWith("/")) return value;
		const filePath = path.resolve(baseDir, raw);
		const contents = fs.readFileSync(filePath);
		return `base64://${contents.toString("base64")}`;
	}

	if (Array.isArray(value)) {
		return value.map((item) => inlineFileUrls(item, baseDir));
	}

	if (isRecord(value)) {
		const out: Record<string, unknown> = {};
		for (const [key, item] of Object.entries(value)) {
			out[key] = inlineFileUrls(item, baseDir);
		}
		return out;
	}

	return value;
}

function envName(parts: string[]): string {
	return parts.join("_").toUpperCase();
}

function resolveSchemaRef(
	node: unknown,
	root: Record<string, unknown>,
): Record<string, unknown> | undefined {
	let current = node;
	let guard = 0;
	while (
		isRecord(current) &&
		typeof current.$ref === "string" &&
		guard++ < 32
	) {
		if (!current.$ref.startsWith("#/")) return undefined;
		current = current.$ref
			.slice(2)
			.split("/")
			.reduce<unknown>(
				(acc, segment) => (isRecord(acc) ? acc[segment] : undefined),
				root,
			);
	}
	return isRecord(current) ? current : undefined;
}

function childSchema(
	schema: Record<string, unknown> | undefined,
	key: string,
	root: Record<string, unknown>,
): Record<string, unknown> | undefined {
	const node = resolveSchemaRef(schema, root);
	if (!node) return undefined;

	const properties = node.properties;
	if (isRecord(properties) && key in properties) {
		return resolveSchemaRef(properties[key], root);
	}

	const patternProperties = node.patternProperties;
	if (isRecord(patternProperties)) {
		for (const [pattern, subSchema] of Object.entries(patternProperties)) {
			if (new RegExp(pattern).test(key)) {
				return resolveSchemaRef(subSchema, root);
			}
		}
	}

	if (isRecord(node.additionalProperties)) {
		return resolveSchemaRef(node.additionalProperties, root);
	}

	return undefined;
}

function flattenValue(
	value: unknown,
	parts: string[],
	out: Record<string, string>,
	schema: Record<string, unknown> | undefined,
	root: Record<string, unknown>,
): void {
	if (Array.isArray(value)) {
		out[envName(parts)] = JSON.stringify(value);
		return;
	}

	if (isRecord(value)) {
		const node = resolveSchemaRef(schema, root);
		const properties = node?.properties;
		if (!isRecord(properties)) {
			out[envName(parts)] = JSON.stringify(value);
			return;
		}

		const entries = Object.entries(value).filter(
			([, item]) => item !== undefined,
		);
		if (entries.length === 0) {
			out[envName(parts)] = "{}";
			return;
		}
		for (const [key, item] of entries) {
			flattenValue(
				item,
				[...parts, key],
				out,
				childSchema(node, key, root),
				root,
			);
		}
		return;
	}

	out[envName(parts)] = String(value);
}

function flattenKratosConfig(
	config: Record<string, unknown>,
): Record<string, string> {
	const out: Record<string, string> = {};
	const root = kratosSchema as Record<string, unknown>;
	for (const [key, value] of Object.entries(config)) {
		if (value === undefined) continue;
		flattenValue(value, [key], out, childSchema(root, key, root), root);
	}
	return out;
}

function formatValidationError(error: ErrorObject): string {
	const location = error.instancePath
		? `auth.${error.instancePath.replace(/^\//, "").replace(/\//g, ".")}`
		: "auth";
	const detail =
		error.keyword === "additionalProperties"
			? `unknown key '${(error.params as { additionalProperty?: string }).additionalProperty}'`
			: error.message;
	return `[${location}] ${detail}`;
}

let validateKratos: ValidateFunction | undefined;

function validateKratosConfig(config: Record<string, unknown>): void {
	if (!validateKratos) {
		const ajv = new Ajv({
			allErrors: true,
			strict: false,
			validateFormats: false,
		});
		ajv.addSchema(kratosTracingSchema);
		validateKratos = ajv.compile(kratosSchema);
	}
	const merged = mergeConfig(clone(BASE_KRATOS_CONFIG), config);
	if (validateKratos(merged)) return;

	const details = (validateKratos.errors ?? []).map(formatValidationError);
	throw new Error(
		`Invalid [auth] configuration (Kratos ${KRATOS_CONFIG_SCHEMA_VERSION} schema): ${details.join("; ")}`,
	);
}

function checkSizes(
	env: Record<string, string>,
	warn: (message: string) => void,
): void {
	let total = 0;
	for (const [key, value] of Object.entries(env)) {
		const size = Buffer.byteLength(value);
		if (size > MAX_AUTH_ENV_VALUE_BYTES) {
			throw new Error(
				`[auth] ${key} is ${Math.round(size / 1024)} KB; environment variables must stay under ${MAX_AUTH_ENV_VALUE_BYTES / 1024} KB`,
			);
		}
		total += size;
	}

	if (total > MAX_AUTH_ENV_TOTAL_BYTES) {
		warn(
			`[auth] produces ${Math.round(total / 1024)} KB of environment variables; totals over ${MAX_AUTH_ENV_TOTAL_BYTES / 1024} KB may exceed container env limits`,
		);
	}
}

export function authEnvFromConfig(
	auth: Record<string, unknown>,
	options: AuthEnvOptions = {},
): Record<string, string> {
	const projectRoot = options.projectRoot ?? process.cwd();
	const baseDir = path.join(projectRoot, "omnibase");
	const kratos = inlineFileUrls(auth, baseDir) as Record<string, unknown>;

	validateKratosConfig(kratos);

	const env = flattenKratosConfig(kratos);
	checkSizes(env, options.warn ?? (() => {}));

	return env;
}
