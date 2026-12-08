import { checkbox, select } from "@inquirer/prompts";
import axios from "axios";
import type { Command } from "commander";
import { unwrapManagedHostingData } from "../utils/api-client";
import {
	loadCredentials,
	type Profile,
	saveCredentials,
} from "../utils/credentials";
import { handleCommandError } from "../utils/errors";
import { logger } from "../utils/logger";

async function login(
	apiKey: string,
	options: { url?: string; name?: string },
): Promise<void> {
	const managedHostingUrl = options.url || "https://api.omnibase.io";

	logger.start(`Verifying API key with ${managedHostingUrl}...`);

	try {
		const response = await axios.post(
			`${managedHostingUrl}/api/v1/api-keys/verify`,
			{},
			{
				headers: {
					Authorization: `Bearer ${apiKey}`,
				},
			},
		);

		const data = unwrapManagedHostingData<{
			tenant_id: string;
			tenant_name: string;
			key_name: string;
			key_prefix: string;
		}>(response.data);
		if (!data?.tenant_id) {
			throw new Error("Invalid API key");
		}

		logger.succeed(`Authenticated as ${data.tenant_name} (${data.key_name})`);

		const credentials = loadCredentials();
		const tenantSlug = data.tenant_name
			.toLowerCase()
			.replace(/[^a-z0-9]/g, "-");
		const keySlug = data.key_name.toLowerCase().replace(/[^a-z0-9]/g, "-");
		const profileName = options.name || `${tenantSlug}-${keySlug}`;

		const profile: Profile = {
			tenant_id: data.tenant_id,
			tenant_name: data.tenant_name,
			key_name: data.key_name,
			key_prefix: data.key_prefix,
			api_key: apiKey,
			managed_hosting_url: managedHostingUrl,
		};

		credentials.profiles[profileName] = profile;
		credentials.active_profile = profileName;

		saveCredentials(credentials);

		logger.succeed(`Profile '${profileName}' saved and set as active.`);
	} catch (error) {
		await handleCommandError(error);
	}
}

async function logout(
	options: { all?: boolean },
	profileArg?: string,
): Promise<void> {
	const credentials = loadCredentials();
	const profiles = Object.keys(credentials.profiles);

	if (profiles.length === 0) {
		logger.warn("No profiles found.");
		return;
	}

	if (options.all) {
		credentials.profiles = {};
		credentials.active_profile = "";
		saveCredentials(credentials);
		logger.succeed("Logged out from all profiles.");
		return;
	}

	let profilesToRemove: string[];

	if (profileArg) {
		if (!credentials.profiles[profileArg]) {
			logger.fail(`Profile '${profileArg}' not found.`);
			return;
		}
		profilesToRemove = [profileArg];
	} else {
		const choices = profiles.map((p) => {
			const profile = credentials.profiles[p];
			const isActive = p === credentials.active_profile;
			return {
				name: `${p} (${profile.tenant_name})${isActive ? " *" : ""}`,
				value: p,
			};
		});

		profilesToRemove = await checkbox({
			message: "Select profiles to logout:",
			choices,
		});

		if (profilesToRemove.length === 0) {
			logger.warn("No profiles selected");
			return;
		}
	}

	for (const profileName of profilesToRemove) {
		delete credentials.profiles[profileName];
	}

	if (profilesToRemove.includes(credentials.active_profile)) {
		const remainingProfiles = Object.keys(credentials.profiles);
		credentials.active_profile = remainingProfiles[0] || "";
	}

	saveCredentials(credentials);

	logger.succeed(
		`Logged out from ${
			profilesToRemove.length
		} profile(s): ${profilesToRemove.join(", ")}`,
	);

	if (credentials.active_profile) {
		logger.log(`   Active profile: ${credentials.active_profile}`);
	}
}

async function switchProfile(profileName?: string): Promise<void> {
	const credentials = loadCredentials();
	const profiles = Object.keys(credentials.profiles);

	if (profiles.length === 0) {
		logger.warn("No profiles found. Run 'omnibase auth login' first.");
		return;
	}

	if (profileName) {
		if (!credentials.profiles[profileName]) {
			logger.fail(`Profile '${profileName}' not found.`);
			logger.log("Available profiles:");
			profiles.forEach((p) => {
				logger.log(`   - ${p}`);
			});
			return;
		}

		credentials.active_profile = profileName;
		saveCredentials(credentials);
		logger.succeed(`Switched to profile '${profileName}'`);
		return;
	}

	const choices = profiles.map((p) => {
		const profile = credentials.profiles[p];
		const isActive = p === credentials.active_profile;
		return {
			name: `${p} (${profile.tenant_name})${isActive ? " - current" : ""}`,
			value: p,
		};
	});

	const selectedProfile = await select({
		message: "Select profile to switch to:",
		choices,
	});

	credentials.active_profile = selectedProfile;
	saveCredentials(credentials);
	logger.succeed(`Switched to profile '${selectedProfile}'`);
}

async function listProfiles(): Promise<void> {
	const credentials = loadCredentials();
	const profiles = Object.keys(credentials.profiles);

	if (profiles.length === 0) {
		logger.warn("No profiles found.");
		return;
	}

	logger.log("Profiles:");
	profiles.forEach((p) => {
		const profile = credentials.profiles[p];
		const active = p === credentials.active_profile ? "*" : " ";
		logger.log(` [${active}] ${p}`);
		logger.log(`      Tenant: ${profile.tenant_name}`);
		logger.log(`      Key: ${profile.key_name} (${profile.key_prefix}...)`);
	});
}

export function addAuthCommands(program: Command): void {
	const auth = program
		.command("auth")
		.summary("Manage authentication profiles")
		.description(
			"Authenticate with OmniBase Cloud and manage the local profiles that " +
				"cloud commands use.\n\n" +
				"Start with `login` to verify an API key and save a profile, then use " +
				"`switch`, `profiles`, and `logout` to manage saved credentials.",
		);

	auth
		.command("login")
		.summary("Authenticate with an API key and save a profile")
		.description(
			"Verify an API key against the managed hosting API and save it as a " +
				"local profile.\n\n" +
				"The profile is named after the tenant and key (or `--name`) and is set " +
				"as active, so subsequent commands use it automatically. " +
				"Authentication is stored in the CLI credentials file, not in the project.\n\n" +
				"Before: obtain an API key from the OmniBase dashboard.\n" +
				"After: a profile is saved and active. Verify with `omnibase auth profiles`.\n\n" +
				"```bash\n" +
				"omnibase auth login sk_live_abc123\n" +
				"omnibase auth login sk_live_abc123 --name staging\n" +
				"omnibase auth login sk_live_abc123 --url https://api.omnibase.io\n" +
				"```",
		)
		.argument("<api_key>", "API Key")
		.option("--url <url>", "Managed hosting URL")
		.option("--name <name>", "Profile name")
		.action(async (apiKey, options) => {
			await login(apiKey, options);
		});

	auth
		.command("logout [profile]")
		.summary("Remove saved authentication profiles")
		.description(
			"Remove one, several, or all saved profiles.\n\n" +
				"With a `[profile]` argument only that profile is removed. Without one, " +
				"an interactive multi-select prompt shows all profiles. `--all` removes " +
				"every profile and clears the active profile.\n\n" +
				"If the active profile is removed, the first remaining profile becomes " +
				"active (or none if the list is empty).\n\n" +
				"```bash\n" +
				"omnibase auth logout\n" +
				"omnibase auth logout staging\n" +
				"omnibase auth logout --all\n" +
				"```",
		)
		.option("--all", "Remove all profiles")
		.action(async (profile, options) => {
			try {
				await logout(options, profile);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message.includes("User force closed")
				) {
					logger.warn("Logout cancelled");
					return;
				}
				await handleCommandError(error);
			}
		});

	auth
		.command("switch [profile]")
		.summary("Change the active profile")
		.description(
			"Set which saved profile subsequent commands use.\n\n" +
				"With a `[profile]` argument the profile is switched directly. Without " +
				"one, an interactive select shows all saved profiles with the current " +
				"one marked.\n\n" +
				"Before: at least one profile must exist (see `omnibase auth login`).\n" +
				"After: commands resolve credentials from the active profile.\n\n" +
				"```bash\n" +
				"omnibase auth switch\n" +
				"omnibase auth switch acme-prod\n" +
				"```",
		)
		.action(async (profile) => {
			try {
				await switchProfile(profile);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message.includes("User force closed")
				) {
					logger.warn("Switch cancelled");
					return;
				}
				await handleCommandError(error);
			}
		});

	auth
		.command("profiles")
		.summary("List saved authentication profiles")
		.description(
			"List every saved profile with its tenant, key name, and key prefix, " +
				"marking the active profile.\n\n" +
				"Before: at least one profile must exist (see `omnibase auth login`).\n\n" +
				"```bash\n" +
				"omnibase auth profiles\n" +
				"```",
		)
		.action(async () => {
			await listProfiles();
		});
}
