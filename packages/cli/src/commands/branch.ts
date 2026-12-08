import * as fs from "node:fs";
import * as path from "node:path";
import { input } from "@inquirer/prompts";
import axios from "axios";
import type { Command } from "commander";
import { createProfileClient } from "../utils/api-client";
import { loadConfig } from "../utils/config";
import { getActiveProfile } from "../utils/credentials";
import {
	findOmnibaseRoot,
	getAvailableEnvironments,
} from "../utils/environment";
import { formatHttpError, handleCommandError } from "../utils/errors";
import { logger } from "../utils/logger";

interface BranchSummary {
	id: string;
	name: string;
	slug?: string;
	status: string;
	api_url?: string;
}

interface BranchDetail extends BranchSummary {
	project_id: string;
	postgrest_url?: string;
	error_message?: string;
}

type ProfileClient = ReturnType<typeof createProfileClient>;

const GONE_BRANCH_STATUSES = new Set(["deleted", "deleting"]);

const FAILED_BRANCH_STATUSES = new Set([
	"failed",
	"failed_deletion",
	"suspended",
	"deleted",
]);

export function isGoneBranchStatus(status: string): boolean {
	return GONE_BRANCH_STATUSES.has(status);
}

export function findLiveBranchByName(
	branches: BranchSummary[],
	name: string,
): BranchSummary | undefined {
	return branches.find(
		(branch) => branch.name === name && !isGoneBranchStatus(branch.status),
	);
}

export function pickLiveBranch(
	branches: BranchSummary[],
	ref: string,
): BranchSummary | undefined {
	const matches = branches.filter(
		(branch) => branch.id === ref || branch.name === ref || branch.slug === ref,
	);
	return (
		matches.find((branch) => !isGoneBranchStatus(branch.status)) ?? matches[0]
	);
}

function resolveProjectId(projectIdFlag?: string): string {
	const root = findOmnibaseRoot();
	const config = loadConfig(root);
	const projectId = projectIdFlag ?? config.project_id;
	if (!projectId) {
		throw new Error(
			"project_id is required. Provide --project-id or set it in omnibase.toml",
		);
	}
	return projectId;
}

async function listProjectBranches(
	api: ProfileClient,
	projectId: string,
): Promise<BranchSummary[]> {
	const response = await api.get(`/api/v1/projects/${projectId}/branches`);
	return Array.isArray(response.data) ? response.data : [];
}

async function getBranchDetail(
	api: ProfileClient,
	branchId: string,
): Promise<BranchDetail> {
	const response = await api.get(`/api/v1/project_branches/${branchId}`);
	return response.data;
}

function isNotFound(error: unknown): boolean {
	return axios.isAxiosError(error) && error.response?.status === 404;
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseSeconds(
	value: string | number | undefined,
	fallback: number,
): number {
	if (value === undefined) return fallback;
	const seconds = Number(value);
	if (!Number.isFinite(seconds) || seconds <= 0) {
		throw new Error(`Invalid timeout: ${value}`);
	}
	return seconds;
}

async function checkBranchHealth(apiUrl: string): Promise<boolean> {
	try {
		const response = await axios.get(
			`${apiUrl.replace(/\/+$/, "")}/health/ready`,
			{ timeout: 10_000, validateStatus: (status) => status === 200 },
		);
		return response.status === 200;
	} catch {
		return false;
	}
}

async function waitForBranchActive(
	api: ProfileClient,
	branchId: string,
	timeoutMs: number,
	quiet: boolean,
): Promise<BranchDetail> {
	const deadline = Date.now() + timeoutMs;
	let lastStatus = "";

	while (Date.now() < deadline) {
		let detail: BranchDetail | undefined;
		try {
			detail = await getBranchDetail(api, branchId);
		} catch (error) {
			if (!isNotFound(error)) throw error;
		}

		if (detail) {
			if (detail.status !== lastStatus) {
				lastStatus = detail.status;
				if (!quiet) logger.info(`Branch status: ${detail.status}`);
			}
			if (detail.status === "active") return detail;
			if (FAILED_BRANCH_STATUSES.has(detail.status)) {
				const message = detail.error_message
					? `${detail.status}: ${detail.error_message}`
					: detail.status;
				throw new Error(`Branch ${detail.name} is ${message}`);
			}
		}

		await sleep(5_000);
	}

	throw new Error(
		`Timed out after ${Math.round(timeoutMs / 1000)}s waiting for branch ${branchId} to become active`,
	);
}

async function waitForBranchHealthy(
	apiUrl: string,
	timeoutMs: number,
	quiet: boolean,
): Promise<void> {
	const deadline = Date.now() + timeoutMs;

	while (Date.now() < deadline) {
		if (await checkBranchHealth(apiUrl)) {
			if (!quiet) logger.succeed(`Branch is healthy at ${apiUrl}`);
			return;
		}
		await sleep(5_000);
	}

	throw new Error(
		`Timed out after ${Math.round(timeoutMs / 1000)}s waiting for ${apiUrl}/health/ready`,
	);
}

async function getApiServiceKey(
	api: ProfileClient,
	branchId: string,
): Promise<string> {
	try {
		const response = await api.get(
			`/api/v1/project_branches/${branchId}/api-service-key`,
		);
		const keyData = response.data?.data ?? response.data;
		const serviceKey = keyData?.api_service_key ?? keyData?.service_key;
		if (!serviceKey) {
			throw new Error("API service key missing from response");
		}
		return serviceKey;
	} catch (error) {
		throw new Error(
			`Failed to load branch API service key: ${formatHttpError(error)}`,
		);
	}
}

export interface BranchEnvInput {
	apiUrl: string;
	serviceKey: string;
	managedHostingUrl: string;
	postgrestUrl?: string | null;
	workerDomain?: string;
	cookieDomain?: string;
	dashboardUrl?: string;
}

export function buildBranchEnv(input: BranchEnvInput): Record<string, string> {
	const apiUrl = input.apiUrl.replace(/\/+$/, "");
	const hostname = new URL(apiUrl).hostname;
	const composedSlug = hostname.split(".")[0];
	if (!composedSlug) {
		throw new Error(`Could not derive a branch slug from ${input.apiUrl}`);
	}

	const workerDomain = (input.workerDomain ?? "omnibase-workers.app").replace(
		/^\.+/,
		"",
	);
	const cookieDomain = input.cookieDomain ?? `.${workerDomain}`;
	const dashboardUrl = (
		input.dashboardUrl ?? `https://${composedSlug}-dashboard.${workerDomain}`
	).replace(/\/+$/, "");
	const postgrestUrl = (input.postgrestUrl ?? `${apiUrl}/api/v1/rest`).replace(
		/\/+$/,
		"",
	);

	return {
		NEXT_PUBLIC_WEBSITE_URL: dashboardUrl,
		WEBSITE_URL: dashboardUrl,
		ALLOWED_RETURN_URLS: dashboardUrl,
		NEXT_PUBLIC_OMNIBASE_WORKER_URL: dashboardUrl,
		OMNIBASE_API_URL: apiUrl,
		NEXT_PUBLIC_OMNIBASE_API_URL: apiUrl,
		OMNIBASE_POSTGREST_URL: postgrestUrl,
		OMNIBASE_SERVICE_KEY: input.serviceKey,
		MANAGED_HOSTING_API_URL: input.managedHostingUrl,
		NEXT_PUBLIC_MANAGED_HOSTING_API_URL: input.managedHostingUrl,
		OMNIBASE_COOKIE_DOMAIN: cookieDomain,
	};
}

type ManagedPlanPostgres = {
	id: string;
	name: string;
	description?: string;
	included?: boolean;
};

type ManagedPlanRegion = {
	id: string;
	name: string;
};

type ManagedPlan = {
	id: string;
	name?: string;
	display_name?: string;
	postgres?: ManagedPlanPostgres[];
	regions?: ManagedPlanRegion[];
};

export function findPlanById(
	plans: ManagedPlan[],
	planId: string,
): ManagedPlan | undefined {
	return plans.find((plan) => plan.id === planId);
}

export function findPostgresById(
	plan: ManagedPlan,
	postgresId: string,
): ManagedPlanPostgres | undefined {
	return (plan.postgres ?? []).find((postgres) => postgres.id === postgresId);
}

async function branchNew(options: {
	projectId?: string;
	name?: string;
}): Promise<void> {
	const root = findOmnibaseRoot();
	const config = loadConfig(root);
	const api = createProfileClient();

	const projectId =
		options.projectId ??
		config.project_id ??
		(await input({ message: "Project ID:" }));
	const branchName =
		options.name ?? (await input({ message: "Branch name:", default: "dev" }));

	logger.start(`Creating branch '${branchName}'...`);

	try {
		const response = await api.post("/api/v1/project_branches", {
			project_id: projectId,
			branch_name: branchName,
		});

		const data = response.data;
		logger.succeed(`Branch '${branchName}' provisioning started`);
		logger.log(`   Branch ID: ${data.branch_id}`);
		logger.log(`   Status: ${data.status}`);
		logger.log("");
		logger.log("Next steps:");
		logger.log(
			`   Use --env ${branchName} with any command once provisioning completes:`,
		);
		logger.log(`   omnibase workers deploy --env ${branchName}`);
		logger.log(`   omnibase migrate push --env ${branchName}`);
	} catch (error) {
		throw new Error(formatHttpError(error));
	}
}

async function branchList(projectIdFlag?: string): Promise<void> {
	const root = findOmnibaseRoot();
	const config = loadConfig(root);
	const projectId = projectIdFlag ?? config.project_id;

	const localEnvs = getAvailableEnvironments();
	if (localEnvs.length > 0) {
		logger.log("Local:");
		for (const env of localEnvs) logger.log(`  - ${env}`);
	}

	if (!projectId) {
		if (localEnvs.length === 0) logger.warn("No environments found.");
		logger.log(
			"Set project_id in omnibase.toml to list cloud branches, or connect with 'omnibase auth login'.",
		);
		return;
	}

	if (!getActiveProfile()) {
		if (localEnvs.length === 0) logger.warn("No environments found.");
		logger.log(
			"Connect to OmniBase Cloud with 'omnibase auth login' to list branches.",
		);
		return;
	}

	logger.start("Fetching branches...");

	try {
		const api = createProfileClient();
		const branches = await listProjectBranches(api, projectId);

		logger.succeed(`Found ${branches.length} branch(es)`);

		if (branches.length === 0) return;

		if (localEnvs.length > 0) logger.newline();
		logger.log("Cloud:");
		for (const b of branches) {
			const statusIcon =
				b.status === "active" ? "✓" : b.status === "provisioning" ? "…" : "✗";
			logger.log(` ${statusIcon} ${b.name} (${b.slug}) — ${b.status}`);
			if (b.api_url) logger.log(`      URL: ${b.api_url}`);
		}
	} catch (error) {
		logger.fail("Failed to fetch branches");
		throw new Error(formatHttpError(error));
	}
}

async function branchEnsure(
	branchName: string,
	options: {
		projectId?: string;
		wait?: boolean;
		timeout?: string;
		healthTimeout?: string;
		json?: boolean;
	},
): Promise<void> {
	const api = createProfileClient();
	const projectId = resolveProjectId(options.projectId);
	const quiet = Boolean(options.json);

	if (!quiet) logger.start(`Resolving branch '${branchName}'...`);

	const branches = await listProjectBranches(api, projectId);
	let branch = findLiveBranchByName(branches, branchName);

	if (branch) {
		if (!quiet)
			logger.succeed(`Reusing branch '${branch.name}' (${branch.id})`);
	} else {
		if (!quiet) logger.start(`Creating branch '${branchName}'...`);
		const response = await api.post("/api/v1/project_branches", {
			project_id: projectId,
			branch_name: branchName,
		});
		branch = {
			id: response.data.branch_id,
			name: branchName,
			slug: "",
			status: response.data.status ?? "provisioning",
		};
		if (!quiet) logger.succeed(`Branch '${branchName}' provisioning started`);
	}

	let detail: BranchDetail = {
		...branch,
		project_id: projectId,
	};

	if (options.wait !== false) {
		const timeoutMs = parseSeconds(options.timeout, 1800) * 1000;
		const healthTimeoutMs = parseSeconds(options.healthTimeout, 600) * 1000;
		detail = await waitForBranchActive(api, branch.id, timeoutMs, quiet);
		if (!detail.api_url) {
			throw new Error(`Branch ${detail.name} is active but has no API URL`);
		}
		await waitForBranchHealthy(detail.api_url, healthTimeoutMs, quiet);
	}

	if (options.json) {
		logger.log(
			JSON.stringify({
				id: detail.id,
				name: detail.name,
				slug: detail.slug,
				status: detail.status,
				project_id: detail.project_id,
				api_url: detail.api_url ?? null,
				postgrest_url: detail.postgrest_url ?? null,
			}),
		);
		return;
	}

	logger.log("");
	logger.log(`Branch: ${detail.name} (${detail.id})`);
	logger.log(`Status: ${detail.status}`);
	if (detail.api_url) logger.log(`API URL: ${detail.api_url}`);
	logger.log("");
	logger.log(`Next steps:`);
	logger.log(
		`   omnibase branch env ${detail.name} --output omnibase/.env.${detail.name}`,
	);
	logger.log(`   omnibase sync all --env ${detail.name}`);
	logger.log(`   omnibase workers deploy --all --env ${detail.name}`);
}

async function branchEnv(
	branchRef: string,
	options: {
		projectId?: string;
		workerDomain?: string;
		cookieDomain?: string;
		dashboardUrl?: string;
		output?: string;
	},
): Promise<void> {
	const api = createProfileClient();
	const projectId = resolveProjectId(options.projectId);

	logger.start(`Resolving branch '${branchRef}'...`);
	const branches = await listProjectBranches(api, projectId);
	const branch = pickLiveBranch(branches, branchRef);
	if (!branch || isGoneBranchStatus(branch.status)) {
		throw new Error(`Branch '${branchRef}' not found in project ${projectId}`);
	}

	const detail = await getBranchDetail(api, branch.id);
	if (!detail.api_url) {
		throw new Error(`Branch '${branchRef}' has no API URL yet`);
	}

	const serviceKey = await getApiServiceKey(api, branch.id);
	const profile = getActiveProfile();
	const managedHostingUrl =
		profile?.managed_hosting_url ?? process.env.MANAGED_HOSTING_API_URL;
	if (!managedHostingUrl) {
		throw new Error(
			"No managed hosting URL configured. Run 'omnibase auth login' or set MANAGED_HOSTING_API_URL.",
		);
	}

	const env = buildBranchEnv({
		apiUrl: detail.api_url,
		postgrestUrl: detail.postgrest_url,
		serviceKey,
		managedHostingUrl,
		workerDomain: options.workerDomain ?? process.env.OMNIBASE_WORKER_DOMAIN,
		cookieDomain: options.cookieDomain ?? process.env.OMNIBASE_COOKIE_DOMAIN,
		dashboardUrl: options.dashboardUrl,
	});
	const content = `${Object.entries(env)
		.map(([key, value]) => `${key}=${value}`)
		.join("\n")}\n`;

	if (options.output) {
		const target = path.resolve(options.output);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.writeFileSync(target, content, { mode: 0o600 });
		logger.succeed(`Wrote branch environment to ${target}`);
		return;
	}

	logger.succeed(`Resolved to ${detail.name} (${detail.id})`);
	logger.log(content.trimEnd());
}

async function branchDelete(
	branchRef: string,
	projectIdFlag?: string,
	options: { ifExists?: boolean } = {},
): Promise<void> {
	const api = createProfileClient();
	const projectId = resolveProjectId(projectIdFlag);

	logger.start(`Resolving branch '${branchRef}'...`);

	const branches = await listProjectBranches(api, projectId);
	const match = pickLiveBranch(branches, branchRef);

	if (!match) {
		if (options.ifExists) {
			logger.succeed(`Branch '${branchRef}' does not exist`);
			return;
		}
		logger.fail(`Branch '${branchRef}' not found`);
		throw new Error(`Branch '${branchRef}' not found in project ${projectId}`);
	}

	if (isGoneBranchStatus(match.status)) {
		if (options.ifExists) {
			logger.succeed(`Branch '${branchRef}' is already ${match.status}`);
			return;
		}
		logger.fail(`Branch '${branchRef}' is already ${match.status}`);
		throw new Error(`Branch '${branchRef}' is already ${match.status}`);
	}

	logger.succeed(`Resolved to ${match.name} (${match.id})`);
	logger.start(`Deprovisioning branch '${branchRef}'...`);

	try {
		await api.delete(`/api/v1/project_branches/${match.id}`);
		logger.succeed(`Branch '${branchRef}' deprovisioning started`);
	} catch (error) {
		logger.fail("Failed to deprovision branch");
		throw new Error(formatHttpError(error));
	}
}

export function addBranchCommands(program: Command): void {
	const branch = program
		.command("branch")
		.summary("Manage project branches")
		.description(
			"Provision, list, and deprovision project branches.\n\n" +
				"Each branch is an isolated environment with its own database, API, " +
				"permissions, and workers. Use `new` to provision one, then reference " +
				"it with `--env <branch>` on other commands.",
		);

	branch
		.command("new")
		.summary("Create a new project branch")
		.description(
			"Provision a new branch (environment) for the project.\n\n" +
				"The project ID comes from `--project-id` or the `project_id` in " +
				"omnibase.toml, and is prompted for if neither is set.\n\n" +
				"After: provisioning starts asynchronously. Once complete, use the " +
				"branch with `--env <branch>` on other commands.\n\n" +
				"```bash\n" +
				"omnibase branch new --name staging\n" +
				"omnibase branch new --project-id proj_123 --name dev\n" +
				"```",
		)
		.option("--project-id <id>", "Project ID")
		.option("--name <name>", "Branch name")
		.action(async (cmdOptions) => {
			try {
				await branchNew(cmdOptions);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	branch
		.command("ensure <branch>")
		.summary("Provision a branch if it does not exist and wait for it")
		.description(
			"Idempotently provision a branch and wait until it is active and its " +
				"API reports ready.\n\n" +
				"An existing live branch with the same name is reused, so this is safe " +
				"to run on every CI job.\n\n" +
				"With `--json`, prints a single JSON object instead of log output. Use " +
				"`--no-wait` to return as soon as provisioning starts.\n\n" +
				"```bash\n" +
				"omnibase branch ensure pr-123\n" +
				"omnibase branch ensure pr-123 --json\n" +
				"```",
		)
		.option("--project-id <id>", "Project ID")
		.option("--no-wait", "Return immediately after provisioning starts")
		.option("--timeout <seconds>", "Provisioning timeout in seconds", "1800")
		.option(
			"--health-timeout <seconds>",
			"Health check timeout in seconds",
			"600",
		)
		.option("--json", "Print the resolved branch as JSON")
		.action(async (branchName, cmdOptions) => {
			try {
				await branchEnsure(branchName, cmdOptions);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	branch
		.command("env <branch>")
		.summary("Export branch URLs and keys as environment variables")
		.description(
			"Resolve a branch's API URL, PostgREST URL, service key, and dashboard " +
				"worker URL, then write them as dotenv content.\n\n" +
				"Use `--output` to write a gitignored `omnibase/.env.<branch>` file " +
				"before `omnibase sync` or `omnibase workers deploy`.\n\n" +
				"```bash\n" +
				"omnibase branch env pr-123 --output omnibase/.env.pr-123\n" +
				"omnibase branch env pr-123\n" +
				"```",
		)
		.option("--project-id <id>", "Project ID")
		.option(
			"--worker-domain <domain>",
			"Workers domain",
			"omnibase-workers.app",
		)
		.option("--cookie-domain <domain>", "Cookie domain")
		.option("--dashboard-url <url>", "Override the dashboard URL")
		.option("--output <path>", "Write dotenv output to a file")
		.action(async (branchRef, cmdOptions) => {
			try {
				await branchEnv(branchRef, cmdOptions);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	branch
		.command("list")
		.summary("List local environments and project branches")
		.description(
			"List the environments available to this project: local environments " +
				"from `omnibase/.env.local`, and the project's cloud branches with " +
				"their status and API URL when a profile and `project_id` are configured.\n\n" +
				"Before: `project_id` must be set in omnibase.toml (or passed with " +
				"`--project-id`) and a profile must be configured to show cloud " +
				"branches; local environments are always shown.\n\n" +
				"```bash\n" +
				"omnibase branch list\n" +
				"omnibase branch list --project-id proj_123\n" +
				"```",
		)
		.option("--project-id <id>", "Project ID")
		.action(async (cmdOptions) => {
			try {
				await branchList(cmdOptions.projectId);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	branch
		.command("rm <branch>")
		.summary("Delete a project branch")
		.description(
			"Delete a branch by name, slug, or ID. The branch is resolved against " +
				"the project's branch list, then deprovisioning is started.\n\n" +
				"This is destructive — the branch's database, workers, and services are " +
				"deprovisioned. `--if-exists` makes a missing or already deleted branch " +
				"a no-op, which is useful in cleanup jobs.\n\n" +
				"```bash\n" +
				"omnibase branch rm staging\n" +
				"omnibase branch rm pr-123 --if-exists\n" +
				"omnibase branch rm br_123 --project-id proj_123\n" +
				"```",
		)
		.option("--project-id <id>", "Project ID")
		.option("--if-exists", "Do not fail if the branch is missing or deleted")
		.action(async (branchRef, cmdOptions) => {
			try {
				await branchDelete(branchRef, cmdOptions.projectId, {
					ifExists: cmdOptions.ifExists,
				});
			} catch (error) {
				await handleCommandError(error);
			}
		});
}
