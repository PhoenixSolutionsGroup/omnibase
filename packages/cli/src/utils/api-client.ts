import { Configuration } from "@omnibase/core-js";
import axios, { type AxiosInstance } from "axios";
import { getActiveProfile } from "./credentials";
import type { EnvironmentConfig } from "./environment";

export function unwrapManagedHostingData<T>(body: unknown): T {
	const record = body as { data?: T } | undefined;
	return (record?.data ?? body) as T;
}

/**
 * Create SDK Configuration for core OmniBase operations.
 * Used for: database, permissions, stripe, email operations.
 * Uses: OMNIBASE_API_URL
 */
export function createOmnibaseSDKConfig(env: EnvironmentConfig): Configuration {
	const profile = getActiveProfile();
	const headers: Record<string, string> = {};

	if (env.branchId) {
		headers["X-Project-ID"] = env.branchId;
	}

	if (env.name !== "local" && profile?.tenant_id) {
		headers["X-Tenant-ID"] = profile.tenant_id;
	}

	if (env.name !== "local" && profile?.api_key) {
		headers["X-Api-Key"] = profile.api_key;
	}

	if (env.omnibaseServiceKey) {
		headers["X-Service-Key"] = env.omnibaseServiceKey;
	}

	return new Configuration({
		basePath: env.omnibaseApiUrl,
		headers,
	});
}

/**
 * Create API client from the active profile directly, without needing an EnvironmentConfig.
 * Used for commands that don't depend on a specific branch/env (login, branch list, etc.).
 */
export function createProfileClient(): AxiosInstance {
	const profile = getActiveProfile();
	if (!profile?.managed_hosting_url) {
		throw new Error("Not logged in. Run 'omnibase auth login' first.");
	}

	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};

	if (profile.tenant_id) {
		headers["X-Tenant-ID"] = profile.tenant_id;
	}

	if (profile.api_key) {
		headers["X-Api-Key"] = profile.api_key;
	}

	return axios.create({
		baseURL: profile.managed_hosting_url,
		headers,
	});
}

/**
 * Create API client for managed hosting operations.
 * Used for: workers deployment, cloud auth verification.
 * Uses: MANAGED_HOSTING_API_URL
 * Throws if MANAGED_HOSTING_API_URL is not configured.
 */
export function createManagedHostingClient(
	env: EnvironmentConfig,
): AxiosInstance {
	const profile = getActiveProfile();

	if (!env.managedHostingApiUrl) {
		throw new Error(
			`MANAGED_HOSTING_API_URL is required for '${env.name}' environment. ` +
				`This is needed for cloud operations like worker deployment.`,
		);
	}

	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};

	if (env.branchId) {
		headers["X-Project-ID"] = env.branchId;
	}

	if (profile?.tenant_id) {
		headers["X-Tenant-ID"] = profile.tenant_id;
	}

	if (profile?.api_key) {
		headers["X-Api-Key"] = profile.api_key;
	}

	return axios.create({
		baseURL: env.managedHostingApiUrl,
		headers,
	});
}
