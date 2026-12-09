import { execSync } from "node:child_process";
import * as fs from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import * as path from "node:path";
import { select } from "@inquirer/prompts";
import type { Command } from "commander";
import FormData from "form-data";
import JSZip from "jszip";
import * as TOML from "smol-toml";
import {
	createManagedHostingClient,
	unwrapManagedHostingData,
} from "../utils/api-client";
import {
	type DeploymentConfig,
	interpolateValue,
	loadConfig,
	loadSecretsMap,
} from "../utils/config";
import {
	type EnvironmentConfig,
	findOmnibaseRoot,
	resolveEnvironment,
} from "../utils/environment";
import { formatHttpError, handleCommandError } from "../utils/errors";
import { logger } from "../utils/logger";

function getDeployments(root: string): DeploymentConfig[] {
	const config = loadConfig(root);
	if (config.deployments.length > 0) return config.deployments;

	throw new Error(
		"No deployments found. Add [[deployments]] to omnibase/omnibase.toml.",
	);
}

async function deployWorkers(
	envFlag?: string,
	nameFlag?: string,
	allFlag?: boolean,
): Promise<void> {
	const root = findOmnibaseRoot();

	const env = await resolveEnvironment(envFlag);

	if (env.name === "local") {
		logger.warn("Workers deployment is not available for local environment.");
		logger.log("Use --env flag to specify a cloud environment:");
		logger.log("   omnibase workers deploy --env dev");
		logger.log("   omnibase workers deploy --env staging");
		logger.log("   omnibase workers deploy --env production");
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

	const deployments = getDeployments(root);
	const secrets = loadSecretsMap(root, env.name);
	let targets: DeploymentConfig[];

	if (nameFlag) {
		const match = deployments.find((d) => d.name === nameFlag);
		if (!match) {
			throw new Error(
				`Deployment '${nameFlag}' not found.\n` +
					`Available deployments: ${deployments.map((d) => d.name).join(", ")}`,
			);
		}
		targets = [match];
	} else if (allFlag) {
		targets = deployments;
	} else if (deployments.length === 1) {
		targets = deployments;
	} else {
		const selected = await select({
			message: "Select deployment to deploy:",
			choices: deployments.map((d) => ({ name: d.name, value: d })),
		});
		targets = [selected];
	}

	const failures: string[] = [];

	for (const dep of targets) {
		const workersDir = path.join(root, "omnibase", dep.path ?? dep.name);
		if (!fs.existsSync(workersDir)) continue;
		await assertWorkerDeploySupported(workersDir, dep.name);
	}

	for (const dep of targets) {
		const workersDir = path.join(root, "omnibase", dep.path ?? dep.name);

		if (!fs.existsSync(workersDir)) {
			logger.fail(
				`Deployment '${dep.name}' directory not found: ${workersDir}`,
			);
			failures.push(dep.name);
			continue;
		}

		logger.start(`Building '${dep.name}' for ${env.name}...`);

		try {
			execSync("bunx wrangler deploy --dry-run --outdir .bundle", {
				cwd: workersDir,
				stdio: "inherit",
				env: { ...process.env, ...secrets },
			});
		} catch (_error) {
			logger.fail(`Build failed for '${dep.name}'. Check the output above.`);
			failures.push(dep.name);
			continue;
		}

		const bundle = await packageWorkerBundle(workersDir, secrets);
		logger.succeed(
			`${dep.name}: packaged (${(bundle.length / 1024).toFixed(1)} KB)`,
		);

		logger.start(`Deploying '${dep.name}'...`);
		try {
			const result = await uploadToManagedHosting(env, bundle, dep.name);
			const deployed = unwrapManagedHostingData<{ url?: string }>(result);
			logger.succeed(`${dep.name} deployed`);
			logger.log(`   URL: ${deployed?.url}`);
		} catch (error) {
			logger.fail(`${dep.name} deploy failed: ${formatHttpError(error)}`);
			failures.push(dep.name);
		}
	}

	if (failures.length > 0) {
		throw new Error(`Failed to deploy: ${failures.join(", ")}`);
	}
}

export async function packageWorkerBundle(
	workersDir: string,
	secrets: Record<string, string> = {},
): Promise<Buffer> {
	const config = (await interpolateValue(
		await loadWranglerConfig(workersDir),
		secrets,
	)) as WranglerConfig;
	delete config.build;
	delete config.name;
	config.main = await resolveBundleEntry(
		path.join(workersDir, ".bundle"),
		config.main,
	);

	const zip = new JSZip();
	await addDirToZip(
		zip,
		path.join(workersDir, ".bundle"),
		(name) => name.endsWith(".map") || name === "README.md",
	);

	const assetsDir = config.assets?.directory;
	if (assetsDir) {
		config.assets = { ...config.assets, directory: "assets" };
		const assetsZip = zip.folder("assets");
		if (!assetsZip)
			throw new Error("Failed to create assets folder in worker zip");
		await addDirToZip(assetsZip, path.join(workersDir, assetsDir));
	}

	zip.file("wrangler.json", JSON.stringify(config, null, 2));

	return zip.generateAsync({
		type: "nodebuffer",
		compression: "DEFLATE",
	});
}

export async function resolveBundleEntry(
	bundleDir: string,
	configuredMain?: string,
): Promise<string> {
	const entries = await readdir(bundleDir, { withFileTypes: true });
	const files = entries
		.filter((e) => e.isFile() && !e.name.endsWith(".map"))
		.map((e) => e.name);

	if (configuredMain) {
		const base = path.basename(configuredMain).replace(/\.[^.]+$/, "");
		const match = files.find(
			(f) => path.basename(f).replace(/\.[^.]+$/, "") === base,
		);
		if (match) return match;
	}

	const candidates = files.filter(
		(f) => !f.startsWith("chunk-") && /\.(js|mjs)$/.test(f),
	);
	if (candidates.length === 1) return candidates[0];

	throw new Error(
		"Could not determine the worker entry module. Check the .bundle output.",
	);
}

interface WranglerAssets {
	directory?: string;
	[key: string]: unknown;
}

interface WranglerConfig {
	build?: unknown;
	name?: unknown;
	main?: string;
	assets?: WranglerAssets;
	triggers?: { crons?: unknown };
	queues?: { producers?: unknown; consumers?: unknown };
	[key: string]: unknown;
}

function isEnoent(error: unknown): boolean {
	return (
		typeof error === "object" &&
		error !== null &&
		"code" in error &&
		error.code === "ENOENT"
	);
}

async function loadWranglerConfig(workersDir: string): Promise<WranglerConfig> {
	const parsers: Record<string, (text: string) => WranglerConfig> = {
		"wrangler.jsonc": stripJsonc,
		"wrangler.json": stripJsonc,
		"wrangler.toml": parseToml,
	};
	for (const [name, parse] of Object.entries(parsers)) {
		const p = path.join(workersDir, name);
		try {
			return parse(await readFile(p, "utf-8"));
		} catch (error: unknown) {
			if (!isEnoent(error)) throw error;
		}
	}
	throw new Error(
		`No wrangler.jsonc, wrangler.json, or wrangler.toml found in ${workersDir}.`,
	);
}

function hasEntries(value: unknown): boolean {
	return Array.isArray(value) && value.length > 0;
}

export async function assertWorkerDeploySupported(
	workersDir: string,
	deploymentName?: string,
): Promise<void> {
	const config = await loadWranglerConfig(workersDir);
	const features: string[] = [];

	if (hasEntries(config.triggers?.crons)) features.push("cron triggers");
	if (
		hasEntries(config.queues?.producers) ||
		hasEntries(config.queues?.consumers)
	) {
		features.push("queues");
	}

	if (features.length === 0) return;

	const label = deploymentName
		? `Deployment '${deploymentName}'`
		: "This deployment";
	throw new Error(
		`${label} declares ${features.join(" and ")}, which managed hosting does not support yet. Remove them from the wrangler config.`,
	);
}

function parseToml(text: string): WranglerConfig {
	return TOML.parse(text) as WranglerConfig;
}

function stripJsonc(text: string): WranglerConfig {
	const noComments = text
		.replace(
			/\\"|"(?:\\"|[^"])*"|(\/\/[^\n\r]*|\/\*[\s\S]*?\*\/)/g,
			(m, comment) => (comment ? "" : m),
		)
		.replace(/,(\s*[}\]])/g, "$1");
	return JSON.parse(noComments) as WranglerConfig;
}

async function addDirToZip(
	folder: JSZip,
	dir: string,
	skip?: (name: string) => boolean,
): Promise<void> {
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			const child = folder.folder(entry.name);
			if (!child) {
				throw new Error(`Failed to create zip folder ${entry.name}`);
			}
			await addDirToZip(child, full, skip);
		} else if (entry.isFile()) {
			if (skip?.(entry.name)) continue;
			folder.file(entry.name, await readFile(full));
		}
	}
}

async function uploadToManagedHosting(
	env: EnvironmentConfig,
	bundle: Buffer,
	deploymentName: string,
) {
	const api = createManagedHostingClient(env);
	const form = new FormData();
	form.append("bundle", bundle, {
		filename: "bundle.zip",
		contentType: "application/zip",
	});

	try {
		const response = await api.post(
			`/api/v1/project_branches/${env.branchId}/workers/${encodeURIComponent(deploymentName)}/deploy`,
			form,
			{
				headers: {
					...form.getHeaders(),
				},
				maxBodyLength: Infinity,
				maxContentLength: Infinity,
			},
		);

		return response.data;
	} catch (error) {
		throw new Error(formatHttpError(error));
	}
}

async function listWorkers(envFlag?: string): Promise<void> {
	const env = await resolveEnvironment(envFlag);

	const api = createManagedHostingClient(env);
	const branchId = env.branchId;

	if (!branchId) {
		throw new Error("No branch selected");
	}

	logger.start("Fetching workers...");

	try {
		const response = await api.get(
			`/api/v1/project_branches/${branchId}/workers`,
		);
		const workers = response.data;

		logger.succeed(`Found ${workers?.length || 0} worker(s)`);

		if (!workers || workers.length === 0) return;

		for (const w of workers) {
			logger.log(` ${w.name}${w.worker_url ? ` — ${w.worker_url}` : ""}`);
		}
	} catch (error) {
		logger.fail("Failed to fetch workers");
		throw new Error(formatHttpError(error));
	}
}

export function addWorkersCommands(program: Command): void {
	const workers = program
		.command("workers")
		.summary("Manage Cloudflare Workers deployments")
		.description(
			"Deploy and inspect the Workers deployments defined in omnibase.toml.\n\n" +
				"Each deployment maps to a directory containing a `wrangler.toml`, " +
				"`wrangler.jsonc`, or `wrangler.json`. " +
				"`deploy` ships a deployment to the managed hosting cloud; `list` shows " +
				"what is currently deployed for a branch.",
		);

	workers
		.command("deploy")
		.summary("Deploy workers to Cloudflare via managed hosting")
		.description(
			"Build, package, and upload one or more Workers deployments for the " +
				"selected cloud branch.\n\n" +
				"End-to-end flow:\n" +
				"1. Resolve the target environment (`--env` or interactive picker).\n" +
				"2. Load the resolved secrets for that branch (see env resolution below).\n" +
				"3. Run `bunx wrangler deploy --dry-run --outdir .bundle` in the " +
				"   deployment directory with the resolved env exported. If the wrangler " +
				"   config declares a `build.command`, wrangler runs it first, so the app " +
				"   is built as part of the deploy; the result is a production bundle.\n" +
				"4. Package the bundle plus any `[assets]` into a self-contained zip, " +
				"   with the deployment's `wrangler.json` `[vars]` interpolated at " +
				"   package time.\n" +
				"5. Upload the bundle to managed hosting, which uploads it to " +
				"   Cloudflare's dispatch namespace through the API and returns the live " +
				"   URL.\n\n" +
				"When a project has a single deployment it deploys directly; with " +
				"multiple deployments you are prompted to select one. `--name` picks a " +
				"specific deployment by name and `--all` deploys every deployment.\n\n" +
				"Before: the branch must be provisioned (has a branch ID) and a profile " +
				"must be configured (`omnibase auth login`). Deployments must exist in " +
				"omnibase.toml. Cloud environments are required — " +
				"deploying to `local` is not supported.\n\n" +
				"Environment variables: `{VAR}` references in the wrangler `[vars]` " +
				"resolve from the branch env file. See the env resolution model on the " +
				"[`config`](/cli/config) page.\n\n" +
				"Caveats: values in `[vars]` are visible in the deployed worker — put " +
				"secrets in `wrangler secret` or the managed-hosting secrets API, not in " +
				"`[vars]`. Unresolved `{VAR}` values are left literal and the CLI warns. " +
				"Managed hosting does not support Cloudflare cron triggers or queues " +
				"yet; deploys fail before upload when the wrangler config declares " +
				"`triggers.crons` or `queues`.\n\n" +
				"```bash\n" +
				"omnibase workers deploy --env dev\n" +
				"omnibase workers deploy --env staging --name api\n" +
				"omnibase workers deploy --env production --all\n" +
				"```",
		)
		.option("--name <name>", "Deploy a specific deployment by name")
		.option("--all", "Deploy all deployments")
		.action(async (cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await deployWorkers(globalOptions.env, cmdOptions.name, cmdOptions.all);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	workers
		.command("list")
		.summary("List deployed workers for a branch")
		.description(
			"List the workers currently deployed for the selected branch, including " +
				"their public URLs.\n\n" +
				"Before: a profile must be configured and the branch must be provisioned.\n\n" +
				"```bash\n" +
				"omnibase workers list --env dev\n" +
				"```",
		)
		.action(async () => {
			try {
				const globalOptions = program.opts();
				await listWorkers(globalOptions.env);
			} catch (error) {
				await handleCommandError(error);
			}
		});
}
