import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { logger } from "./logger";

export interface PlatformService {
	image: string;
	version: string;
	identity?: {
		schema_id: string;
		required_traits: string[];
	};
	anon_role?: string;
	authenticated_role?: string;
	service_role?: string;
	extensions?: string[];
	roles?: string[];
	settings?: Record<string, string>;
}

export interface PlatformRequirements {
	services: Record<string, PlatformService>;
}

export type EffectiveVersions = Record<string, string> & {
	auth: string;
	api: string;
	perm: string;
	postgrest: string;
	postgres: string;
};

export interface ResolvedPlatform {
	requirements: PlatformRequirements;
	versions: EffectiveVersions;
}

export const GITHUB_REPO = "PhoenixSolutionsGroup/omnibase";
export const PLATFORM_REQUIREMENTS_PATH = "apps/api/requirements/platform.json";

export const DEFAULT_PLATFORM_REQUIREMENTS: PlatformRequirements = {
	services: {
		auth: { image: "oryd/kratos", version: "v25.4.0" },
		permissions: { image: "oryd/keto", version: "v25.4.0" },
		postgrest: { image: "postgrest/postgrest", version: "v14.3" },
		postgres: { image: "ghcr.io/cloudnative-pg/postgresql", version: "17" },
	},
};

const VERSION_TO_SERVICE: Record<keyof EffectiveVersions, string> = {
	auth: "auth",
	api: "api",
	perm: "permissions",
	postgrest: "postgrest",
	postgres: "postgres",
};

export async function fetchPlatformRequirements(
	apiVersion: string,
	fetchFn: typeof fetch = fetch,
): Promise<PlatformRequirements | null> {
	const ref = `api-v${apiVersion}`;
	const res = await fetchFn(
		`https://raw.githubusercontent.com/${GITHUB_REPO}/${ref}/${PLATFORM_REQUIREMENTS_PATH}`,
		{ signal: AbortSignal.timeout(10_000) },
	);
	if (res.status === 404) return null;
	if (!res.ok) {
		throw new Error(
			`Failed to fetch platform requirements for api ${apiVersion} (${res.status})`,
		);
	}
	return (await res.json()) as PlatformRequirements;
}

function major(version: string): string {
	return version.split(".")[0] ?? version;
}

function matches(
	service: keyof EffectiveVersions,
	requested: string,
	required: string,
): boolean {
	if (service === "postgres") {
		return major(requested) === major(required);
	}
	return requested === required;
}

export function resolveEffectiveVersions(
	apiVersion: string,
	requested: Record<string, string>,
	requirements: PlatformRequirements,
): EffectiveVersions {
	if (!apiVersion) {
		throw new Error(
			"[versions] api is required; pin it in omnibase.toml so auth, permissions, PostgREST and Postgres resolve from the matching API release",
		);
	}

	const versions: EffectiveVersions = {
		auth: "",
		api: apiVersion,
		perm: "",
		postgrest: "",
		postgres: "",
	};

	for (const key of ["auth", "perm", "postgrest", "postgres"] as const) {
		const serviceName = VERSION_TO_SERVICE[key];
		const service = requirements.services[serviceName];
		if (!service) {
			throw new Error(
				`API ${apiVersion} does not declare a ${serviceName} requirement`,
			);
		}

		const pinned = requested[key];
		if (
			pinned &&
			pinned !== "latest" &&
			!matches(key, pinned, service.version)
		) {
			throw new Error(
				`[versions] ${key} = "${pinned}" is not supported by API ${apiVersion}; it requires ${serviceName} ${service.version}`,
			);
		}
		if (pinned === "latest") {
			logger.warn(
				`[versions] ${key} = "latest" ignored; API ${apiVersion} requires ${serviceName} ${service.version}`,
			);
		}

		versions[key] = pinned && pinned !== "latest" ? pinned : service.version;
	}

	const unknown = Object.keys(requested).filter(
		(key) => !(key in VERSION_TO_SERVICE),
	);
	for (const key of unknown) {
		logger.warn(`[versions] key '${key}' is ignored`);
	}

	return versions;
}

export function defaultRequirementsCacheDir(): string {
	const base =
		process.env.OMNIBASE_CACHE_DIR ||
		process.env.XDG_CACHE_HOME ||
		join(homedir(), ".cache");
	return join(base, "omnibase", "platform-requirements");
}

function readCachedRequirements(
	apiVersion: string,
	cacheDir: string,
): PlatformRequirements | null {
	try {
		const raw = readFileSync(join(cacheDir, `${apiVersion}.json`), "utf8");
		const parsed = JSON.parse(raw) as PlatformRequirements;
		return parsed?.services && Object.keys(parsed.services).length > 0
			? parsed
			: null;
	} catch {
		return null;
	}
}

function writeCachedRequirements(
	apiVersion: string,
	cacheDir: string,
	requirements: PlatformRequirements,
): void {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(
			join(cacheDir, `${apiVersion}.json`),
			`${JSON.stringify(requirements, null, 2)}\n`,
		);
	} catch {}
}

export async function loadPlatformRequirements(
	apiVersion: string,
	requested: Record<string, string>,
	fetchFn: typeof fetch = fetch,
	cacheDir: string = defaultRequirementsCacheDir(),
): Promise<ResolvedPlatform> {
	const cached = readCachedRequirements(apiVersion, cacheDir);
	if (cached) {
		return {
			requirements: cached,
			versions: resolveEffectiveVersions(apiVersion, requested, cached),
		};
	}

	let requirements = DEFAULT_PLATFORM_REQUIREMENTS;
	try {
		const fetched = await fetchPlatformRequirements(apiVersion, fetchFn);
		if (fetched) {
			requirements = fetched;
			writeCachedRequirements(apiVersion, cacheDir, fetched);
		} else {
			writeCachedRequirements(
				apiVersion,
				cacheDir,
				DEFAULT_PLATFORM_REQUIREMENTS,
			);
			logger.warn(
				`No platform requirements published for api ${apiVersion}; using built-in defaults`,
			);
		}
	} catch (error) {
		logger.warn(
			`Could not fetch platform requirements for api ${apiVersion}: ${
				error instanceof Error ? error.message : String(error)
			}; using built-in defaults`,
		);
	}

	return {
		requirements,
		versions: resolveEffectiveVersions(apiVersion, requested, requirements),
	};
}
