import type { Command } from "commander";
import { createManagedHostingClient } from "../utils/api-client";
import { authEnvFromConfig } from "../utils/auth-env";
import {
	assertValidVersions,
	cloudConfigOf,
	interpolateValue,
	loadConfig,
	loadSecretsMap,
	type OmnibaseConfig,
} from "../utils/config";
import { findOmnibaseRoot, resolveEnvironment } from "../utils/environment";
import { formatHttpError, handleCommandError } from "../utils/errors";
import { logger } from "../utils/logger";

export function stripUnresolvedOidcProviders(
	payload: Record<string, unknown>,
): string[] {
	const auth = payload.auth as Record<string, unknown> | undefined;
	const selfservice = auth?.selfservice as Record<string, unknown> | undefined;
	const methods = selfservice?.methods as Record<string, unknown> | undefined;
	const oidc = methods?.oidc as Record<string, unknown> | undefined;
	const config = oidc?.config as Record<string, unknown> | undefined;
	const providers = config?.providers as
		| Array<Record<string, unknown>>
		| undefined;
	if (!config || !Array.isArray(providers)) return [];

	const dropped: string[] = [];
	const remaining = providers.filter((provider) => {
		const unresolved = ["client_id", "client_secret"].some((key) => {
			const value = provider[key];
			return (
				typeof value === "string" && /\{[A-Za-z_][A-Za-z0-9_]*\}/.test(value)
			);
		});
		if (unresolved) {
			dropped.push(String(provider.provider ?? provider.id ?? "unknown"));
			return false;
		}
		return true;
	});

	if (remaining.length === 0) {
		delete config.providers;
	} else {
		config.providers = remaining;
	}
	return dropped;
}

export async function pushEnvConfig(envFlag?: string): Promise<void> {
	const root = findOmnibaseRoot();
	const env = await resolveEnvironment(envFlag);

	if (env.name === "local") {
		logger.warn("Config push is not available for the local environment.");
		logger.log("   omnibase config push --env <branch>");
		return;
	}

	if (!env.branchId) {
		throw new Error(
			`No branch ID resolved for environment '${env.name}'.\n` +
				`Ensure your branch has finished provisioning.`,
		);
	}

	if (!env.managedHostingApiUrl) {
		throw new Error(
			`No managed hosting URL resolved for environment '${env.name}'.\n` +
				`Ensure your profile is configured: 'omnibase auth login'`,
		);
	}

	const config = loadConfig(root);
	if (!config.project_id) {
		throw new Error(
			"project_id is required in omnibase/omnibase.toml for config push.",
		);
	}

	const secrets = loadSecretsMap(root, env.name);

	const resolved = interpolateValue(config, secrets) as OmnibaseConfig;
	if (resolved.versions) {
		assertValidVersions(resolved.versions);
	}
	const payload = cloudConfigOf(resolved);
	const droppedOidc = stripUnresolvedOidcProviders(payload);
	if (droppedOidc.length > 0) {
		logger.warn(
			`Skipping OIDC provider(s) with unresolved credentials: ${droppedOidc.join(", ")}`,
		);
	}
	const auth = payload.auth as Record<string, unknown> | undefined;
	delete payload.auth;
	if (auth) {
		payload.auth_env = authEnvFromConfig(auth, {
			projectRoot: root,
			warn: (message) => logger.warn(message),
		});
	}
	const sections = Object.keys(payload);
	if (sections.length === 0) {
		logger.info("Nothing to push: omnibase.toml has no cloud config sections.");
		return;
	}

	const unresolved = [
		...new Set(
			JSON.stringify(payload).match(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g) ?? [],
		),
	];
	if (unresolved.length > 0) {
		logger.warn(
			`Unresolved ${unresolved.join(", ")} left literal. ` +
				`Set them in process.env or omnibase/.env.${env.name}.`,
		);
	}

	logger.start(
		`Applying config (${sections.join(", ")}) to branch ${env.name}...`,
	);

	const api = createManagedHostingClient(env);

	try {
		const response = await api.post<{
			message: string;
			applied: string[];
			ignored: string[];
		}>(`/api/v1/project_branches/${env.branchId}/env/config`, payload);

		const result = response.data;
		if (result.applied && result.applied.length > 0) {
			logger.succeed(`Config applied: ${result.applied.join(", ")}`);
		} else {
			logger.info("No config changes applied.");
		}
		if (result.ignored && result.ignored.length > 0) {
			logger.warn(`Ignored: ${result.ignored.join(", ")}`);
		}
	} catch (error) {
		throw new Error(formatHttpError(error));
	}
}

export function addConfigCommands(program: Command): void {
	const config = program
		.command("config")
		.summary("Manage cloud environment configuration")
		.description(
			"Push configuration to a cloud branch and resolve per-environment " +
				"variables.\n\n" +
				"**Environment variable injection**\n\n" +
				"Several commands resolve `{VAR}` references in your configuration " +
				'(e.g. `selfservice.default_browser_return_url = "{PUBLIC_WEBSITE_URL}"`) from a two-layer ' +
				"model:\n\n" +
				"- **omnibase/omnibase.toml** (committed) — the structure, with `{VAR}` " +
				"references for per-environment values.\n" +
				"- **omnibase/.env.<branch>** (gitignored) — flat `KEY=VALUE`, one file " +
				"per branch/environment (`.env.local` for local dev).\n\n" +
				"Resolution order, per key, first non-empty wins:\n" +
				"`process.env` → `omnibase/.env.<branch>` (from `--env` or the " +
				"interactive picker) → the literal `{VAR}` left in place.\n\n" +
				"This drives `workers deploy` (wrangler build env + packaged " +
				"`[vars]`), `config push` (interpolation of the cloud config " +
				"sections), and `omnibase start` (control-plane env + dev-server spawns).\n\n" +
				"Caveats: unresolved `{VAR}` values are left literal and the CLI warns; " +
				"secrets belong in the managed-hosting secrets API or `wrangler secret`, " +
				"never in `[vars]` (vars are visible in the deployed worker).",
		);

	config
		.command("push")
		.summary("Push omnibase.toml config to managed hosting")
		.description(
			"Push the cloud-relevant sections of omnibase.toml to the selected " +
				"branch, interpolating `{VAR}` references first.\n\n" +
				"Everything except `[local]`, `project_id`, and `deployments` is sent; " +
				"managed hosting applies what it understands and reports the rest. " +
				"`[local]` stays on this machine — that is where Stripe lives, since " +
				"managed hosting owns Stripe env via the Connect account it provisions " +
				"per branch. `[versions]` keys are validated before push.\n\n" +
				"Before: `project_id` must be set in omnibase.toml, a profile must be " +
				"configured, and the branch must be provisioned. Pushing to `local` is " +
				"not supported.\n\n" +
				"After: the branch reports which sections were applied and which were " +
				"ignored. Unresolved `{VAR}` values are warned about and left literal.\n\n" +
				"See the env resolution model on the [`config`](/cli/config) page.\n\n" +
				"```bash\n" +
				"omnibase config push --env dev\n" +
				"omnibase config push --env staging\n" +
				"```",
		)
		.action(async (_cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await pushEnvConfig(globalOptions.env);
			} catch (error) {
				await handleCommandError(error);
			}
		});
}
