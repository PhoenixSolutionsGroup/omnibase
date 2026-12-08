import {
	type ChildProcess,
	execFileSync,
	type StdioOptions,
	spawn,
	spawnSync,
} from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {
	assertValidVersions,
	interpolateValue,
	loadConfig,
	loadSecretsMap,
	localEnvFromConfig,
	type OmnibaseConfig,
} from "./config";
import {
	type EnvironmentConfig,
	findOmnibaseRoot,
	getProjectName,
} from "./environment";
import { logger } from "./logger";
import { imageForVersion } from "./versions";

const VERSION_COMPOSE_SERVICES: Record<string, string[]> = {
	auth: ["auth", "auth-migrate"],
	api: ["rest-api", "db-migrate"],
	perm: ["permissions", "permissions-migrate"],
	postgrest: ["postgrest"],
	postgres: ["postgres"],
};

/**
 * Fail fast if a [versions] tag doesn't exist on the registry, before
 * `docker compose up` starts pulling. Uses `docker manifest inspect` so the
 * real registry (with Docker's auth/rate-limit handling) answers, not a
 * hand-rolled HTTP call. Network/daemon errors warn and continue — the
 * compose pull will surface the real failure.
 */
function imageExistsLocally(image: string): boolean {
	try {
		execFileSync("docker", ["image", "inspect", image], { stdio: "ignore" });
		return true;
	} catch {
		return false;
	}
}

function manifestIsMissing(error: unknown): boolean {
	const stderr = (error as { stderr?: Buffer }).stderr?.toString() ?? "";
	const stdout = (error as { stdout?: Buffer }).stdout?.toString() ?? "";
	const text = `${stderr}\n${stdout}`.toLowerCase();
	return [
		"no such manifest",
		"manifest unknown",
		"name unknown",
		"not found",
	].some((needle) => text.includes(needle));
}

function verifyVersionsExist(versions: Record<string, string>): void {
	const missing: string[] = [];
	for (const [svc, ver] of Object.entries(versions)) {
		const image = imageForVersion(svc, ver);
		if (!image) continue;
		if (imageExistsLocally(image)) continue;
		try {
			execFileSync("docker", ["manifest", "inspect", image], {
				stdio: "pipe",
			});
		} catch (error) {
			if (manifestIsMissing(error)) {
				missing.push(`${svc}=${ver}`);
			} else {
				logger.warn(
					`Could not verify ${image} (registry unreachable?); continuing so docker compose can pull it`,
				);
			}
		}
	}
	if (missing.length > 0) {
		throw new Error(
			`[versions] tag(s) not found on the registry: ${missing.join(", ")}`,
		);
	}
}

/**
 * Build a small override compose file pinning the image tags for the services
 * declared under [versions]. Returned path is appended to the compose file
 * list so later files win. Returns null when there is nothing to override.
 */
export function buildVersionsOverrideCompose(
	projectRoot: string,
	versions: Record<string, string>,
): string | null {
	const entries: string[] = [];
	for (const svc of Object.keys(versions)) {
		const image = imageForVersion(svc, versions[svc]);
		const composeServices = VERSION_COMPOSE_SERVICES[svc] ?? [];
		if (!image || composeServices.length === 0) continue;
		for (const name of composeServices) {
			entries.push(`  ${name}:`, `    image: ${image}`);
		}
	}
	if (entries.length === 0) return null;

	const body = ["services:", ...entries, ""].join("\n");
	const overridePath = path.join(
		os.tmpdir(),
		`omnibase-${path.basename(projectRoot)}-versions.yaml`,
	);
	fs.writeFileSync(overridePath, body);
	return overridePath;
}

/**
 * Get the path to the CLI's docker directory
 */
export function getDockerDir(): string {
	return path.join(__dirname, "..", "..", "docker");
}

/**
 * Get the list of compose files for a given mode
 */
export function getComposeFiles(mode?: string): string[] {
	const dockerDir = getDockerDir();
	const baseFile = path.join(dockerDir, "docker-compose.base.yml");

	const files = [baseFile];

	if (mode === "dev") {
		files.push(path.join(dockerDir, "docker-compose.dev.yml"));
	} else if (mode === "test") {
		files.push(path.join(dockerDir, "docker-compose.test.yml"));
	} else if (mode === "perf-test") {
		files.push(path.join(dockerDir, "docker-compose.perf-test.yml"));
	} else {
		// No mode specified - use local compose with persistent volumes
		files.push(path.join(dockerDir, "docker-compose.local.yml"));
	}

	return files;
}

/**
 * Validate that all compose files exist
 */
export function validateComposeFiles(files: string[]): void {
	for (const file of files) {
		if (!fs.existsSync(file)) {
			throw new Error(
				`Compose file not found at: ${file}\nMake sure you're in a valid omnibase project directory.`,
			);
		}
	}
}

export interface DockerComposeOptions {
	mode?: string;
	envConfig: EnvironmentConfig;
	stdio?: StdioOptions;
	versions?: Record<string, string>;
}

/**
 * Build the env file handed to docker compose.
 *
 * The local env file supplies secrets and machine-specific values; anything
 * declared in omnibase.toml is layered on top so the same config drives local
 * containers and cloud deployments. {VAR} resolves from process.env then the
 * env file — for local dev that file is .env.local, which is exactly where
 * dev-only secrets belong.
 *
 * The original file's text is copied verbatim and the derived values appended,
 * so multi-line values (JWKS blobs and the like) survive untouched and the
 * later definitions win.
 *
 * Returns the original env file path when omnibase.toml contributes nothing,
 * so projects without a toml behave as before.
 */
export function buildEffectiveEnvFile(envName: string): string {
	const root = findOmnibaseRoot();
	const config = loadConfig(root);
	const branchEnvPath = path.join(root, "omnibase", `.env.${envName}`);
	const envPath =
		envName && envName !== "local" && fs.existsSync(branchEnvPath)
			? branchEnvPath
			: path.join(root, "omnibase", ".env.local");

	const fileText = fs.existsSync(envPath)
		? fs.readFileSync(envPath, "utf-8")
		: "";

	const secrets = loadSecretsMap(root, envName);
	const resolved = interpolateValue(config, secrets) as OmnibaseConfig;
	const derived = localEnvFromConfig(resolved, root);

	if (Object.keys(derived).length === 0) {
		return envPath;
	}

	const appended = Object.entries(derived)
		.map(([k, v]) => `${k}=${v}`)
		.join("\n");
	const body =
		(fileText.endsWith("\n") || fileText === "" ? fileText : `${fileText}\n`) +
		"\n# --- derived from omnibase.toml (overrides the above) ---\n" +
		appended +
		"\n";

	const effectivePath = path.join(
		os.tmpdir(),
		`omnibase-${getProjectName()}-${envName}.env`,
	);
	fs.writeFileSync(effectivePath, body, { mode: 0o600 });

	return effectivePath;
}

interface DockerComposeInvocation {
	args: string[];
	cwd: string;
	env: NodeJS.ProcessEnv;
}

/**
 * Build the `docker compose` arguments, cwd and env for a command with the
 * correct compose files and environment
 */
function buildDockerComposeInvocation(
	command: string,
	services: string[],
	options: DockerComposeOptions,
): DockerComposeInvocation {
	const projectRoot = findOmnibaseRoot();
	const projectName = getProjectName();
	const composeFiles = getComposeFiles(options.mode);

	validateComposeFiles(composeFiles);

	const config = loadConfig(projectRoot);
	const versions = options.versions ?? config.versions;
	if (versions && Object.keys(versions).length > 0) {
		assertValidVersions(versions);
		const effective =
			options.mode === "dev"
				? Object.fromEntries(
						Object.entries(versions).filter(([key]) => key !== "api"),
					)
				: versions;
		verifyVersionsExist(effective);
		const override = buildVersionsOverrideCompose(projectRoot, effective);
		if (override) composeFiles.push(override);
	}

	const envPath = buildEffectiveEnvFile(options.envConfig.name);

	const composeArgs = composeFiles.flatMap((f) => ["-f", f]);
	const serviceArgs = services.length > 0 ? services : [];

	const commandParts = command.split(/\s+/);
	return {
		args: [
			"compose",
			"--project-name",
			projectName,
			...composeArgs,
			"--env-file",
			envPath,
			...commandParts,
			...serviceArgs,
		],
		cwd: projectRoot,
		env: {
			...process.env,
			OMNIBASE_PROJECT_DIR: projectRoot,
			OMNIBASE_ENV_FILE: envPath,
		},
	};
}

/**
 * Run a docker compose command with the correct compose files and environment
 */
export function runDockerComposeCommand(
	command: string,
	services: string[],
	options: DockerComposeOptions,
): void {
	const { args, cwd, env } = buildDockerComposeInvocation(
		command,
		services,
		options,
	);

	const result = spawnSync("docker", args, {
		stdio: options.stdio || "inherit",
		cwd,
		env,
	});

	if (result.status !== 0) {
		const stderr = result.stderr?.toString().trim();
		throw new Error(
			stderr
				? `Command failed: docker ${args.join(" ")}\n${stderr}`
				: `Command failed: docker ${args.join(" ")}`,
		);
	}
}

/**
 * Start a docker compose command without blocking, for attached commands like
 * `up` that run until interrupted. The caller owns the returned process.
 */
export function spawnDockerComposeCommand(
	command: string,
	services: string[],
	options: DockerComposeOptions,
): ChildProcess {
	const { args, cwd, env } = buildDockerComposeInvocation(
		command,
		services,
		options,
	);

	return spawn("docker", args, {
		stdio: options.stdio || "inherit",
		cwd,
		env,
	});
}

/**
 * Run a command inside a running docker compose service
 */
export function composeExec(
	service: string,
	cmd: string[],
	options: DockerComposeOptions,
): void {
	const projectRoot = findOmnibaseRoot();
	const projectName = getProjectName();
	const composeFiles = getComposeFiles(options.mode);

	validateComposeFiles(composeFiles);

	const envPath = buildEffectiveEnvFile(options.envConfig.name);
	const composeArgs = composeFiles.flatMap((f) => ["-f", f]);
	const cmdArgs = [
		"compose",
		"--project-name",
		projectName,
		...composeArgs,
		"--env-file",
		envPath,
		"exec",
		"-T",
		service,
		...cmd,
	];

	const result = spawnSync("docker", cmdArgs, {
		stdio: options.stdio || "inherit",
		cwd: projectRoot,
		env: {
			...process.env,
			OMNIBASE_PROJECT_DIR: projectRoot,
			OMNIBASE_ENV_FILE: envPath,
		},
	});

	if (result.status !== 0) {
		throw new Error(`Command failed: docker ${cmdArgs.join(" ")}`);
	}
}

/**
 * Restart a docker service
 */
export async function restartDockerService(
	service: string,
	options: DockerComposeOptions,
): Promise<boolean> {
	try {
		runDockerComposeCommand("restart", [service], options);
		return true;
	} catch {
		return false;
	}
}
