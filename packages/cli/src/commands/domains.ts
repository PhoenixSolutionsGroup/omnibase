import type { Command } from "commander";
import { createManagedHostingClient } from "../utils/api-client";
import { resolveEnvironment } from "../utils/environment";
import { formatHttpError, handleCommandError } from "../utils/errors";
import { logger } from "../utils/logger";

async function domainAdd(
	envFlag: string | undefined,
	domain: string,
): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);

	logger.start(`Adding domain ${domain}...`);

	try {
		const response = await api.post(`/api/v1/domains`, { hostname: domain });
		const d = response.data;

		logger.succeed(`Domain ${domain} added (status: ${d.status})`);
		if (d.dcv_record_name && d.dcv_record_value) {
			logger.log("Add these DNS records at your domain provider:");
			logger.log(` ${d.hostname} CNAME → ${d.cname_target}`);
			logger.log(` ${d.dcv_record_name} TXT → ${d.dcv_record_value}`);
			logger.log("Then run: omnibase domains status <id>");
		} else {
			logger.log(`Point ${domain} to ${d.cname_target}`);
		}
	} catch (error) {
		logger.fail("Failed to add domain");
		throw new Error(formatHttpError(error));
	}
}

async function domainList(envFlag: string | undefined): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);

	logger.start("Fetching domains...");

	try {
		const response = await api.get(`/api/v1/domains`);
		const domains = response.data;

		logger.succeed(`Found ${domains?.length || 0} domain(s)`);

		if (!domains || domains.length === 0) return;

		for (const d of domains) {
			logger.log(
				` ${d.hostname} — ${d.status}${d.ssl_status ? ` (ssl: ${d.ssl_status})` : ""}`,
			);
		}
	} catch (error) {
		logger.fail("Failed to fetch domains");
		throw new Error(formatHttpError(error));
	}
}

async function domainRemove(
	envFlag: string | undefined,
	domainId: string,
): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);

	logger.start("Removing domain...");

	try {
		await api.delete(`/api/v1/domains/${domainId}`);
		logger.succeed("Domain removed");
	} catch (error) {
		logger.fail("Failed to remove domain");
		throw new Error(formatHttpError(error));
	}
}

async function domainStatus(
	envFlag: string | undefined,
	domainId: string,
	pollSeconds: number,
): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);

	const deadline = Date.now() + pollSeconds * 1000;

	try {
		while (Date.now() < deadline) {
			const response = await api.get(`/api/v1/domains/${domainId}/status`);
			const d = response.data;

			logger.log(
				` ${d.hostname} — ${d.status}${d.ssl_status ? ` (ssl: ${d.ssl_status})` : ""}`,
			);

			if (d.status === "active") {
				logger.succeed(`Domain ${d.hostname} is live`);
				return;
			}

			if (d.dcv_record_name && d.dcv_record_value && d.status !== "active") {
				logger.log("DNS records needed:");
				logger.log(` ${d.hostname} CNAME → ${d.cname_target}`);
				logger.log(` ${d.dcv_record_name} TXT → ${d.dcv_record_value}`);
				logger.log("Waiting for DNS + certificate issuance...");
			}

			await new Promise((resolve) => setTimeout(resolve, 5000));
		}
		logger.fail("Timed out waiting for domain activation");
	} catch (error) {
		logger.fail("Failed to check domain status");
		throw new Error(formatHttpError(error));
	}
}

async function domainAttach(
	envFlag: string | undefined,
	domainId: string,
	workerName: string,
	hostname?: string,
): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);
	const branchId = env.branchId;

	if (!branchId) {
		throw new Error("No branch selected");
	}

	logger.start(`Attaching domain ${domainId} to worker ${workerName}...`);

	try {
		const body: Record<string, string> = { account_domain_id: domainId };
		if (hostname) body.hostname = hostname;

		const response = await api.post(
			`/api/v1/project_branches/${branchId}/workers/${encodeURIComponent(workerName)}/domains`,
			body,
		);
		const d = response.data;

		logger.succeed(`Domain ${d.hostname} attached (status: ${d.status})`);
	} catch (error) {
		logger.fail("Failed to attach domain");
		throw new Error(formatHttpError(error));
	}
}

async function domainDetach(
	envFlag: string | undefined,
	domainId: string,
): Promise<void> {
	const env = await resolveEnvironment(envFlag);
	const api = createManagedHostingClient(env);
	const branchId = env.branchId;

	if (!branchId) {
		throw new Error("No branch selected");
	}

	logger.start("Removing domain from worker...");

	try {
		await api.delete(
			`/api/v1/project_branches/${branchId}/worker-domains/${domainId}`,
		);
		logger.succeed("Domain removed from worker");
	} catch (error) {
		logger.fail("Failed to remove domain from worker");
		throw new Error(formatHttpError(error));
	}
}

export function addDomainsCommands(program: Command): void {
	const domains = program
		.command("domains")
		.summary("Manage account-level custom domains")
		.description(
			"Add, validate, and attach custom domains (e.g. `example.com` or " +
				"`*.example.com`) to workers.\n\n" +
				"Domains are account-level: add one, point your DNS records at it, " +
				"wait for activation with `status`, then attach it to a worker with " +
				"`attach`.",
		);

	domains
		.command("add <domain>")
		.summary("Add a custom domain")
		.description(
			"Add an account-level custom domain, for example `example.com` or " +
				"`*.example.com`.\n\n" +
				"The response includes the CNAME target and, when required, a TXT " +
				"DCV record. Add these at your DNS provider, then poll with " +
				"`omnibase domains status <id>` until the domain is active.\n\n" +
				"Before: a profile and a provisioned branch must be configured.\n\n" +
				"```bash\n" +
				"omnibase domains add example.com --env dev\n" +
				"omnibase domains add '*.example.com' --env dev\n" +
				"```",
		)
		.action(async (domain, _cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await domainAdd(globalOptions.env, domain);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	domains
		.command("list")
		.summary("List account-level custom domains")
		.description(
			"List every account-level domain with its status and SSL status.\n\n" +
				"```bash\n" +
				"omnibase domains list --env dev\n" +
				"```",
		)
		.action(async () => {
			try {
				const globalOptions = program.opts();
				await domainList(globalOptions.env);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	domains
		.command("rm <domain-id>")
		.summary("Remove a custom domain")
		.description(
			"Remove a custom domain by ID and detach it from all workers.\n\n" +
				"Use `omnibase domains list` to find the domain ID.\n\n" +
				"```bash\n" +
				"omnibase domains list --env dev\n" +
				"omnibase domains rm dom_123 --env dev\n" +
				"```",
		)
		.action(async (domainId, _cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await domainRemove(globalOptions.env, domainId);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	domains
		.command("status <domain-id>")
		.summary("Poll domain status until active")
		.description(
			"Poll the status of a custom domain until it activates or the timeout " +
				"elapses (default 120s).\n\n" +
				"While DNS and certificate issuance are pending it prints the records " +
				"still needed; it exits successfully as soon as the domain is live.\n\n" +
				"Before: the domain must exist (see `omnibase domains add`).\n\n" +
				"```bash\n" +
				"omnibase domains status dom_123 --env dev\n" +
				"omnibase domains status dom_123 --timeout 300 --env dev\n" +
				"```",
		)
		.option("--timeout <seconds>", "Poll timeout in seconds", "120")
		.action(async (domainId, cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await domainStatus(
					globalOptions.env,
					domainId,
					parseInt(cmdOptions.timeout, 10),
				);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	domains
		.command("attach <domain-id>")
		.summary("Attach a validated domain to a worker")
		.description(
			"Attach an activated account-level domain to a worker on the current " +
				"branch.\n\n" +
				"`--worker` is required and names the deployment (matching the name in " +
				"omnibase.toml or `omnibase/workers/`). For wildcard domains use " +
				"`--hostname` to choose the concrete hostname to route.\n\n" +
				"Before: the domain must be active (see `omnibase domains status`).\n\n" +
				"```bash\n" +
				"omnibase domains attach dom_123 --worker api --env dev\n" +
				"omnibase domains attach dom_123 --worker api --hostname www.example.com --env dev\n" +
				"```",
		)
		.requiredOption("--worker <name>", "Worker deployment name")
		.option(
			"--hostname <hostname>",
			"Concrete hostname to route (required for wildcard domains)",
		)
		.action(async (domainId, cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await domainAttach(
					globalOptions.env,
					domainId,
					cmdOptions.worker,
					cmdOptions.hostname,
				);
			} catch (error) {
				await handleCommandError(error);
			}
		});

	domains
		.command("detach <domain-id>")
		.summary("Detach a domain from a worker")
		.description(
			"Detach a domain from the current branch's worker. The account-level " +
				"domain itself is kept.\n\n" +
				"```bash\n" +
				"omnibase domains detach dom_123 --env dev\n" +
				"```",
		)
		.action(async (domainId, _cmdOptions) => {
			try {
				const globalOptions = program.opts();
				await domainDetach(globalOptions.env, domainId);
			} catch (error) {
				await handleCommandError(error);
			}
		});
}
