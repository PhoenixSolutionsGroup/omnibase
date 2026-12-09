#!/usr/bin/env node

import { type ChildProcess, spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { Command } from "commander";
import packageJson from "../package.json";
import { addAuthCommands } from "./commands/auth";
import { addBranchCommands } from "./commands/branch";
import { addConfigCommands } from "./commands/config";
import { addDocsCommands } from "./commands/docs";
import { addDomainsCommands } from "./commands/domains";
import { addEmailCommands } from "./commands/email";
import { addMigrateCommands } from "./commands/migrate";
import { addPermissionsCommands } from "./commands/permissions";
import { addPolicyCommands } from "./commands/policy";
import { addStripeCommands } from "./commands/stripe";
import { addSyncCommands } from "./commands/sync";
import { addTypegenCommands } from "./commands/typegen";
import { addWorkersCommands } from "./commands/workers";
import { writeAgentPointers } from "./utils/agent-files";
import {
	loadConfig,
	loadWranglerConfigFile,
	type OmnibaseConfig,
	resolveStartEnv,
} from "./utils/config";
import {
	getComposeFiles,
	runDockerComposeCommand,
	spawnDockerComposeCommand,
	validateComposeFiles,
} from "./utils/docker";
import { findOmnibaseRoot, loadLocalEnvironment } from "./utils/environment";
import { logger } from "./utils/logger";
import {
	fetchBaseNamespaceFiles,
	writeNamespaceFiles,
} from "./utils/permission-namespaces";
import {
	type EffectiveVersions,
	loadPlatformRequirements,
	resolveApiVersion,
} from "./utils/platform-requirements";
import {
	formatStartSummary,
	type SummaryEntry,
	waitForApiReady,
} from "./utils/start-summary";
import { fetchLatestVersions, pinVersionsInToml } from "./utils/versions";

export const program = new Command();

program
	.name("omnibase")
	.description(
		"OmniBase CLI - Manage Docker Compose services and environment configuration",
	)
	.version(packageJson.version)
	.option("--env <environment>", "Override environment for this command")
	.option(
		"--mode <mode>",
		"Docker compose mode: 'dev', 'test', 'perf-test', or 'default' (default: default)",
	);

function createTemplateFiles(targetDir: string): void {
	const omnibaseDir = path.join(targetDir, "omnibase");
	const templateDir = path.join(__dirname, "..", "templates");

	if (!fs.existsSync(omnibaseDir)) {
		fs.mkdirSync(omnibaseDir, { recursive: true });
	}

	fs.cpSync(templateDir, omnibaseDir, { recursive: true });

	const envExample = path.join(omnibaseDir, ".env.example");
	const envLocal = path.join(omnibaseDir, ".env.local");
	if (fs.existsSync(envExample) && !fs.existsSync(envLocal)) {
		fs.copyFileSync(envExample, envLocal);
	}

	writeAgentPointers(targetDir);
}

async function pinTemplateVersions(targetDir: string): Promise<string> {
	const tomlPath = path.join(targetDir, "omnibase", "omnibase.toml");
	const versions = await fetchLatestVersions();
	const apiVersion = versions.api ?? "latest";
	if (!versions.api) {
		logger.warn(
			'Could not resolve the latest api version from Docker Hub; pinning [versions] api = "latest"',
		);
	}
	const toml = fs.readFileSync(tomlPath, "utf-8");
	fs.writeFileSync(tomlPath, pinVersionsInToml(toml, { api: apiVersion }));
	return apiVersion;
}

async function scaffoldPermissions(
	targetDir: string,
	apiVersion: string,
): Promise<void> {
	const dir = path.join(targetDir, "omnibase", "permissions");
	fs.mkdirSync(dir, { recursive: true });

	try {
		const files = await fetchBaseNamespaceFiles(apiVersion);
		const written = writeNamespaceFiles(targetDir, files);
		if (written.length > 0) {
			logger.succeed(`Added ${written.length} permission namespace file(s)`);
		}
	} catch {
		logger.warn(
			`Could not fetch base permissions for api ${apiVersion}; run 'omnibase start' then 'omnibase permissions fix' to add them`,
		);
	}
}

async function resolvePlatformVersions(
	config: OmnibaseConfig,
): Promise<EffectiveVersions> {
	const requestedApi = config.versions?.api;
	if (!requestedApi) {
		throw new Error(
			"[versions] api is required; pin it in omnibase.toml so auth, permissions, PostgREST and Postgres resolve from the matching API release",
		);
	}

	const apiVersion = await resolveApiVersion(requestedApi);
	const { versions } = await loadPlatformRequirements(apiVersion, {
		...(config.versions ?? {}),
		api: apiVersion,
	});
	return versions;
}

async function runDockerCompose(
	_envOverride?: string,
	composeMode?: string,
	command?: string,
	services: string[] = [],
	stdio: "inherit" | "pipe" | "ignore" = "inherit",
	versions?: Record<string, string>,
): Promise<void> {
	try {
		const envConfig = loadLocalEnvironment();

		logger.log(`Using environment: ${envConfig.name}`);
		logger.log(`Using mode: ${composeMode || "local"}`);

		const composeFiles = getComposeFiles(composeMode);
		validateComposeFiles(composeFiles);

		runDockerComposeCommand(command || "up", services, {
			mode: composeMode,
			envConfig,
			stdio,
			versions,
		});
	} catch (error) {
		if (error instanceof Error) {
			throw new Error(`Docker compose command failed: ${error.message}`);
		}
		throw error;
	}
}

async function startDockerComposeAttached(
	_envOverride: string | undefined,
	composeMode: string | undefined,
	command: string,
	versions?: Record<string, string>,
): Promise<ChildProcess> {
	const envConfig = loadLocalEnvironment();

	logger.log(`Using environment: ${envConfig.name}`);
	logger.log(`Using mode: ${composeMode || "local"}`);

	const composeFiles = getComposeFiles(composeMode);
	validateComposeFiles(composeFiles);

	return spawnDockerComposeCommand(command, [], {
		mode: composeMode,
		envConfig,
		stdio: ["ignore", "pipe", "pipe"],
		versions,
	});
}

program
	.command("init")
	.summary("Initialize a new omnibase project")
	.description(
		"Scaffold an `omnibase/` directory with the project template files.\n\n" +
			"Creates `omnibase/omnibase.toml`, `omnibase/.env.local`, a Stripe " +
			"config, the default `omnibase/db/` layout, and `omnibase/permissions/` " +
			"with the base namespaces from the pinned API release's Git tag. If an " +
			"`omnibase/` directory already exists the command exits without changing " +
			"anything.\n\n" +
			"The generated `omnibase.toml` pins `api` to the latest published " +
			"version. Auth, permissions, PostgREST, and Postgres resolve from that " +
			"API release's platform requirements, so new projects don't pick up " +
			"breaking images without an API bump. If Docker Hub can't be reached, " +
			"`api` is pinned to `latest`, and `omnibase start` resolves the newest " +
			"published API release before loading its platform requirements.\n\n" +
			"```bash\n" +
			"omnibase init\n" +
			"```\n\n" +
			"After: edit `omnibase/omnibase.toml`, add secrets to " +
			"`omnibase/.env.local`, then run `omnibase start`.",
	)
	.action(async () => {
		const currentDir = process.cwd();
		const omnibaseDir = path.join(currentDir, "omnibase");

		if (fs.existsSync(omnibaseDir)) {
			logger.warn("omnibase directory already exists");
			logger.log(
				"  Remove the existing omnibase directory if you want to reinitialize",
			);
			return;
		}

		logger.start("Initializing omnibase project...");
		createTemplateFiles(currentDir);
		const apiVersion = await pinTemplateVersions(currentDir);
		await scaffoldPermissions(currentDir, apiVersion);
		logger.succeed("Project initialized successfully");
		logger.newline();
		logger.log("Next steps:");
		logger.log(
			"  1. Edit omnibase/omnibase.toml with your project configuration",
		);
		logger.log("  2. Add secrets to omnibase/.env.local");
		logger.log(
			"  3. Edit omnibase/stripe/example.config.json with your Stripe products",
		);
		logger.log("  4. Run 'omnibase start' to begin development");
	});

let childProcesses: ChildProcess[] = [];
let composeProcess: ChildProcess | null = null;
let shuttingDown = false;

function cleanup(): void {
	for (const cp of childProcesses) {
		if (!cp.killed) cp.kill("SIGTERM");
	}
	childProcesses = [];
}

// An attached `docker compose up` stops its containers on SIGINT; wait for it
// to finish instead of exiting underneath it.
function shutdown(signal: NodeJS.Signals): void {
	shuttingDown = true;
	cleanup();
	const compose = composeProcess;
	if (compose && compose.exitCode === null && compose.signalCode === null) {
		if (signal === "SIGTERM") compose.kill("SIGTERM");
		return;
	}
	process.exit(0);
}

process.on("SIGINT", () => {
	logger.newline();
	logger.info("Shutting down...");
	shutdown("SIGINT");
});

process.on("SIGTERM", () => {
	shutdown("SIGTERM");
});

program
	.command("start")
	.summary("Start services and deployment dev servers")
	.description(
		"Start the local control-plane services with Docker Compose, then spawn " +
			"a dev server for every deployment configured under `[[deployments]]` " +
			"in omnibase.toml. With no deployments configured it starts the control " +
			"plane only.\n\n" +
			"The control plane runs in the foreground with `docker compose up`; " +
			"container and dev-server logs are held back until the API reports ready, " +
			"then stream normally. Press Ctrl+C to stop everything. Pass `-d` to start " +
			"the containers detached (`docker compose up -d`) and stop them later " +
			"with `omnibase stop`. Use `--verbose` to stream logs from the start. " +
			"Each deployment " +
			"directory runs `bun run dev` on `http://localhost:<port>` (default " +
			"ports start at 8787 and increment per deployment).\n\n" +
			"Readiness is determined by the API's `/health/ready` endpoint (2 minute " +
			"timeout). Once the API reports ready, a summary lists the URL of each " +
			"service " +
			"(API, data API, auth, Postgres, Adminer, Mailpit, storage) and each " +
			"deployment dev server. If startup fails or times out, the buffered logs " +
			"are printed.\n\n" +
			"Image versions: `api` is pinned under `[versions]` in omnibase.toml. " +
			"Auth, permissions, PostgREST, and Postgres resolve from the pinned API " +
			"release's platform requirements; override them under `[versions]` only " +
			"when needed.\n\n" +
			"Environment variables: the dev-server processes receive the same " +
			"resolved env as a cloud deploy — `process.env` → `omnibase/.env.<branch>` " +
			"(and `omnibase/.env.local` for the local environment), plus the " +
			"deployment's wrangler " +
			"`[vars]` after `{VAR}` interpolation. See the env resolution model on " +
			"the [`config`](/cli/config) page.\n\n" +
			"```bash\n" +
			"omnibase start\n" +
			"omnibase start -d\n" +
			"omnibase start --build\n" +
			"omnibase start --verbose\n" +
			"```",
	)
	.option("--build", "Build images before starting containers")
	.option("-d, --detach", "Run containers in the background")
	.option("--verbose", "Stream container and dev-server logs from the start")
	.action(async (cmdOptions) => {
		const startupLogs: string[] = [];
		let streamLogs = Boolean(cmdOptions.verbose);
		let startupComplete = false;

		const bufferLog = (line: string) => {
			if (streamLogs) {
				logger.log(line);
				return;
			}
			startupLogs.push(line);
		};

		const dumpStartupLogs = () => {
			if (startupLogs.length === 0) return;
			logger.newline();
			logger.log("Startup logs:");
			for (const line of startupLogs) logger.log(line);
			startupLogs.length = 0;
		};

		const startStreamingLogs = () => {
			streamLogs = true;
			for (const line of startupLogs) logger.log(line);
			startupLogs.length = 0;
		};

		const failStartup = (message: string): never => {
			dumpStartupLogs();
			cleanup();
			if (composeProcess) {
				composeProcess.kill("SIGTERM");
				composeProcess = null;
			}
			logger.fail(message);
			process.exit(1);
		};

		try {
			const globalOptions = program.opts();
			const mode = globalOptions.mode || "local";
			const detached = Boolean(cmdOptions.detach);
			const composeCommand = [
				"up",
				detached ? "-d" : "",
				cmdOptions.build ? "--build" : "",
			]
				.filter(Boolean)
				.join(" ");

			const root = findOmnibaseRoot();
			const config = loadConfig(root);
			const envName = globalOptions.env || "local";
			const versions = await resolvePlatformVersions(config);

			logger.log(
				`Versions: api ${versions.api}, auth ${versions.auth}, perm ${versions.perm}, postgrest ${versions.postgrest}, postgres ${versions.postgres}`,
			);
			logger.start("Starting services...");

			if (detached) {
				await runDockerCompose(
					globalOptions.env || "local",
					mode,
					composeCommand,
					[],
					"pipe",
					versions,
				);
			} else {
				const compose = await startDockerComposeAttached(
					globalOptions.env || "local",
					mode,
					composeCommand,
					versions,
				);
				composeProcess = compose;
				compose.stdout?.on("data", (data: Buffer) => {
					for (const line of data.toString().split("\n").filter(Boolean)) {
						bufferLog(line);
					}
				});
				compose.stderr?.on("data", (data: Buffer) => {
					for (const line of data.toString().split("\n").filter(Boolean)) {
						bufferLog(line);
					}
				});
				compose.on("error", (error) => {
					failStartup(`Docker compose failed to start: ${error.message}`);
				});
				compose.on("exit", (code, signal) => {
					if (!startupComplete && !shuttingDown) {
						failStartup(
							`Docker compose exited before services became ready (${
								signal ?? `code ${code}`
							})`,
						);
						return;
					}
					cleanup();
					process.exit(code ?? 0);
				});
			}

			const deployments = config.deployments;
			const started: SummaryEntry[] = [];

			if (deployments.length === 0) {
				bufferLog("No deployments configured; starting control plane only");
			}

			for (let i = 0; i < deployments.length; i++) {
				const dep = deployments[i];
				const depPath = path.join(root, "omnibase", dep.path ?? dep.name);
				const port = dep.port ?? 8787 + i;

				if (!fs.existsSync(depPath)) {
					bufferLog(`! ${dep.name}: directory not found at ${depPath}`);
					continue;
				}

				const wranglerConfig = loadWranglerConfigFile(depPath);
				const env = resolveStartEnv(root, envName, wranglerConfig);

				const cp = spawn("bun", ["run", "dev"], {
					cwd: depPath,
					stdio: ["ignore", "pipe", "pipe"],
					env: { ...env, PORT: String(port) },
				});

				cp.stdout?.on("data", (data: Buffer) => {
					for (const line of data.toString().split("\n").filter(Boolean)) {
						bufferLog(`[${dep.name}] ${line}`);
					}
				});

				cp.stderr?.on("data", (data: Buffer) => {
					for (const line of data.toString().split("\n").filter(Boolean)) {
						bufferLog(`[${dep.name}] ${line}`);
					}
				});

				cp.on("exit", (code) => {
					if (code !== null && code !== 0) {
						if (!startupComplete && !shuttingDown) {
							failStartup(
								`[${dep.name}] exited with code ${code} before services became ready`,
							);
							return;
						}
						logger.warn(`[${dep.name}] exited with code ${code}`);
					}
				});

				childProcesses.push(cp);
				started.push({ name: dep.name, url: `http://localhost:${port}` });
			}

			logger.update("Waiting for services to be ready...");
			const ready = await waitForApiReady();
			if (!ready) {
				failStartup(
					"API did not report ready within 2 minutes; services may still be starting",
				);
			}

			startupComplete = true;
			logger.succeed("Omnibase is running");
			formatStartSummary(started).forEach((line) => {
				logger.log(line);
			});
			logger.newline();
			logger.log(
				detached
					? "Press Ctrl+C to stop the dev servers (run 'omnibase stop' to stop the containers)"
					: "Press Ctrl+C to stop all services",
			);
			startStreamingLogs();
		} catch (error) {
			failStartup(error instanceof Error ? error.message : String(error));
		}
	});

program
	.command("stop")
	.summary("Stop the Docker Compose services")
	.description(
		"Stop the local control-plane services started by `omnibase start` and " +
			"terminate any spawned deployment dev servers.\n\n" +
			"Runs `docker compose down` for the current compose mode.\n\n" +
			"```bash\n" +
			"omnibase stop\n" +
			"```",
	)
	.action(async () => {
		try {
			const options = program.opts();
			logger.start("Stopping services...");
			cleanup();
			await runDockerCompose("local", options.mode, "down", [], "inherit", {});
			logger.succeed("Services stopped");
		} catch (error) {
			logger.fail(error instanceof Error ? error.message : String(error));
			process.exit(1);
		}
	});

addPermissionsCommands(program);
addAuthCommands(program);
addStripeCommands(program);
addEmailCommands(program);
addMigrateCommands(program);
addPolicyCommands(program);
addTypegenCommands(program);
addBranchCommands(program);
addConfigCommands(program);
addWorkersCommands(program);
addDomainsCommands(program);
addSyncCommands(program);
addDocsCommands(program);

if (require.main === module) {
	program.parse();
}
