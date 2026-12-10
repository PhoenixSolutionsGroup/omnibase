<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/omnibase-logo-dark.svg">
  <img src=".github/assets/omnibase-logo-light.svg" alt="OmniBase" width="96" height="96">
</picture>

# OmniBase

**The open-source backend for multi-tenant SaaS.**

Auth, tenants, permissions, Postgres, storage, email, and Stripe billing in one stack.
Run it on your own machine with a single command, or use our cloud platform.

[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![CLI](https://img.shields.io/npm/v/@omnibase/cli?label=%40omnibase%2Fcli)](https://www.npmjs.com/package/@omnibase/cli)
[![core-js](https://img.shields.io/npm/v/@omnibase/core-js?label=%40omnibase%2Fcore-js)](https://www.npmjs.com/package/@omnibase/core-js)
[![API image](https://img.shields.io/docker/v/phoenixsolutionsgroup/omnibase-api?label=api%20image&sort=semver)](https://hub.docker.com/r/phoenixsolutionsgroup/omnibase-api)
![Status: Alpha](https://img.shields.io/badge/status-alpha-orange)

[Website](https://omnibase.tech) · [Docs](https://docs.omnibase.tech) · [Quickstart](https://docs.omnibase.tech/guides/quickstart) · [Dashboard](https://dashboard.omnibase.tech) · [Roadmap](#roadmap)

</div>

---

## Why OmniBase?

Most backends hand you a database and auth, then leave tenancy, roles, and billing to you. OmniBase starts from the shape of a B2B SaaS app: every user belongs to one or more **tenants**, every request carries an **active tenant**, and every layer (permissions, row-level security, storage, Stripe customers) is scoped to it.

- **Tenancy is the default.** Tenants, invitations, members, and per-tenant custom roles are built in. Switching tenants is one call, and RLS policies read the active tenant from the request.
- **Your backend lives in Git.** Schema, RLS policies, permission namespaces, email templates, Stripe products, and auth settings are files under `omnibase/`. `omnibase sync` pushes them to any environment.
- **Stripe without the plumbing.** Declare products, prices, meters, coupons, and webhooks in JSON. OmniBase reconciles them against live Stripe, reports drift, and proxies Stripe API calls with the tenant's customer filled in.
- **Built on proven open source.** Postgres, Ory Kratos, Ory Keto, PostgREST, and any S3-compatible store. No proprietary runtime to get locked into.
- **Self-host or managed.** The same stack runs locally under Docker Compose and on [omnibase.tech](https://omnibase.tech), where each Git branch can get its own isolated environment.

## Features

| Area                | What you get                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth**            | Email/password, one-time codes, and OIDC social login via Ory Kratos. Sessions, identities, API keys, and logout. Every Kratos setting is configurable from `omnibase.toml`.    |
| **Multi-tenancy**   | Tenants, invitations, members, and tenant switching. Each tenant gets a Stripe customer when created with a billing email.                                                      |
| **Permissions**     | Role-based access with custom roles per tenant, on top of relationship-based policies in Ory Keto. Namespaces are written in TypeScript and deployed with the CLI.              |
| **Database**        | PostgreSQL with a Prisma schema, Atlas-managed migrations, RLS policies written in TypeScript with `definePolicy`, generated types, and a PostgREST data API at `/api/v1/rest`. |
| **Storage**         | Presigned uploads and downloads, public objects, and short-lived S3 credentials. RustFS locally, Cloudflare R2 on managed hosting.                                              |
| **Payments**        | Stripe configuration as code with validation, drift detection, and change history. Usage-based billing through meters. A Stripe proxy that works with the official Stripe SDKs. |
| **Email**           | App and system templates, a send API, and per-tenant send permissions. Mailpit catches mail locally.                                                                            |
| **Workers**         | Deploy any Wrangler project (Hono, Next.js via OpenNext, plain fetch handlers) as a Cloudflare Worker with branch-scoped env vars.                                              |
| **Managed hosting** | Projects, branches, custom domains, environment config, logs, usage, and a table editor at [dashboard.omnibase.tech](https://dashboard.omnibase.tech).                          |
| **SDKs**            | Typed TypeScript and Go clients generated from the OpenAPI spec, with a namespaced facade (`omnibase.tenants.invites.createInvite(...)`).                                       |

## Architecture

```mermaid
flowchart TB
    app["Your app<br/>web · server · worker"]
    cli["omnibase CLI"]

    subgraph stack["OmniBase stack"]
        api["OmniBase API (Go)"]
        kratos["Ory Kratos<br/>auth"]
        keto["Ory Keto<br/>permissions"]
        rest["PostgREST<br/>data API"]
        s3[("S3 storage<br/>RustFS · R2")]
        smtp["SMTP<br/>Mailpit · SES"]
        pg[("PostgreSQL + RLS")]
    end

    stripe["Stripe"]

    app -- "SDK / HTTP" --> api
    cli -- "sync · migrate · deploy" --> api
    api --> kratos & keto & rest & s3 & smtp
    api -- "config sync · proxy" --> stripe
    kratos & keto & rest --> pg
```

The API is the single entry point. It authenticates the request (session token, service key, or app key), resolves the active tenant, checks permissions, and then serves the call itself or forwards it to Kratos, PostgREST, or Stripe. PgBouncer sits in front of Postgres, and the CLI runs the whole stack with Docker Compose.

## Quickstart

You need [Docker](https://docs.docker.com/get-docker/) with Compose v2 and [Bun](https://bun.sh).

```bash
npm i -g @omnibase/cli

mkdir my-app && cd my-app
omnibase init
omnibase start
```

`omnibase init` scaffolds an `omnibase/` directory and pins the latest API release. `omnibase start` pulls the images, runs migrations, starts a dev server for each deployment in `omnibase.toml`, and prints where everything is:

```text
  Omnibase API:            http://localhost:8080
    Auth:                  http://localhost:8080/api/v1/auth
    Permissions:           http://localhost:8080/api/v1/permissions
    Database:              http://localhost:8080/api/v1/database
    Data API (PostgREST):  http://localhost:8080/api/v1/rest
  PostgreSQL:              localhost:5432
  PgBouncer:               localhost:6432
  Adminer (DB UI):         http://localhost:8081
  Mailpit (email UI):      http://localhost:8025
  RustFS API (storage):    http://localhost:9000
  RustFS console:          http://localhost:9001
  default:                 http://localhost:8787
```

Then push your project config (migrations, permissions, email templates, Stripe products) into the running stack:

```bash
omnibase sync all
```

The [quickstart guide](https://docs.omnibase.tech/guides/quickstart) continues from here with users, tenants, and billing.

## Your backend as code

Everything that defines your backend is a file you can review in a pull request:

| Path                            | What it defines                                             | Applied with                                         |
| ------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------- |
| `omnibase/omnibase.toml`        | Deployments, pinned versions, and every Kratos auth setting | `omnibase start`, `omnibase config push`             |
| `omnibase/db/schema/*.prisma`   | Tables and columns                                          | `omnibase migrate generate`, `omnibase migrate push` |
| `omnibase/db/policies/*.ts`     | Row-level security policies                                 | `omnibase migrate generate`                          |
| `omnibase/permissions/*.ts`     | Keto namespaces and tenant roles                            | `omnibase permissions push`                          |
| `omnibase/email/`               | Auth and app email templates                                | `omnibase email push`                                |
| `omnibase/stripe/*.config.json` | Products, prices, meters, coupons, promo codes, webhooks    | `omnibase stripe push`                               |
| `omnibase/.env.<env>`           | Secrets per environment, gitignored                         | read by every command                                |

An RLS policy, for example, compiles to SQL migrations:

```ts
import { definePolicy } from "@omnibase/cli/db/policies";
import type { Prisma } from "./generated";

definePolicy<Prisma.Projects>("projects", {
	select: {
		anon: { published: true },
		auth: (a) => ({ tenant_id: a.tenantId }),
	},
	insert: { anon: false, auth: (a) => ({ tenant_id: a.tenantId }) },
	update: { anon: false, auth: (a) => ({ tenant_id: a.tenantId }) },
	delete: { anon: false, auth: true },
});
```

## Using the SDK

```bash
npm install @omnibase/core-js
```

```ts
import { Configuration, createClient } from "@omnibase/core-js";

const omnibase = createClient(
	new Configuration({
		basePath: process.env.OMNIBASE_API_URL,
		apiKey: (header) => (header === "X-Session-Token" ? sessionToken : ""),
	}),
);

const { tenant } = await omnibase.tenants.createTenant({
	name: "Acme Inc.",
	billingEmail: "billing@acme.com",
});

await omnibase.tenants.switchActiveTenant({ tenantId: tenant.id });

await omnibase.tenants.invites.createInvite({
	email: "teammate@acme.com",
	role: "member",
	inviteUrl: "https://app.acme.com/invite",
});

const { uploadUrl } = await omnibase.storage.uploadFile({
	path: `${tenant.id}/logos/acme.png`,
});
```

Server-side code can authenticate with a service key (`X-Service-Key`) instead of a user session. For checkout, subscriptions, and invoices, point the official Stripe SDK at `{OMNIBASE_API_URL}/stripe`; see the [Stripe guide](https://docs.omnibase.tech/guides/stripe).

The Go client is at `github.com/phoenixsolutionsgroup/omnibase/sdk/core/go` and exposes the same operations.

## Managed hosting

The same project deploys to [omnibase.tech](https://omnibase.tech). Each branch is an isolated environment with its own database, auth, storage bucket, email sending, and Stripe connection.

```bash
omnibase auth login <api-key>
omnibase branch new --name staging
omnibase sync all --env staging
omnibase workers deploy --env staging
omnibase domains add app.example.com
```

`omnibase branch ensure <branch>` creates a branch if it doesn't exist and waits until it's ready, which makes per-PR preview environments a single step in CI. Projects, branches, deployments, logs, usage, and data are also managed from the [dashboard](https://dashboard.omnibase.tech).

OmniBase's own dashboard, docs, and website are deployed this way: they are `[[deployments]]` in [`omnibase/omnibase.toml`](omnibase/omnibase.toml), shipped by [`deploy-apps.yml`](.github/workflows/deploy-apps.yml).

## Working with AI agents

`omnibase init` writes `AGENTS.md` and `CLAUDE.md` into your project, and the CLI can search and print the current docs so agents don't guess at APIs:

```bash
omnibase docs search "tenant jwt" --json
omnibase docs get guides/storage
```

The docs are also available as [`llms.txt`](https://docs.omnibase.tech/llms.txt).

## Packages

| Package                                                                | Path                                                 | Description                                                                                    |
| ---------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`@omnibase/cli`](https://www.npmjs.com/package/@omnibase/cli)         | [`packages/cli`](packages/cli)                       | Local stack, migrations, config sync, and managed-hosting commands                             |
| [`@omnibase/core-js`](https://www.npmjs.com/package/@omnibase/core-js) | [`sdk/core/js`](sdk/core/js)                         | TypeScript client generated from the OpenAPI spec                                              |
| Go SDK                                                                 | [`sdk/core/go`](sdk/core/go)                         | Go client generated from the OpenAPI spec                                                      |
| [`@omnibase/nextjs`](https://www.npmjs.com/package/@omnibase/nextjs)   | [`sdk/framework/nextjs`](sdk/framework/nextjs)       | Next.js auth flows, session handling, and middleware (being replaced, see [roadmap](#roadmap)) |
| [`@omnibase/react`](https://www.npmjs.com/package/@omnibase/react)     | [`sdk/framework/react`](sdk/framework/react)         | React hooks and context (being replaced, see [roadmap](#roadmap))                              |
| [`@omnibase/shadcn`](https://www.npmjs.com/package/@omnibase/shadcn)   | [`sdk/component/shadcn`](sdk/component/shadcn)       | shadcn/ui auth, tenant, and pricing components (being replaced, see [roadmap](#roadmap))       |
| `openapi-facade`                                                       | [`packages/openapi-facade`](packages/openapi-facade) | Generator for the namespaced SDK facades                                                       |

| App       | Path                               | Description                                                                                                                   |
| --------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| API       | [`apps/api`](apps/api)             | Go REST API, published as [`phoenixsolutionsgroup/omnibase-api`](https://hub.docker.com/r/phoenixsolutionsgroup/omnibase-api) |
| Dashboard | [`apps/dashboard`](apps/dashboard) | Managed-hosting console (Next.js)                                                                                             |
| Docs      | [`apps/docs`](apps/docs)           | [docs.omnibase.tech](https://docs.omnibase.tech) (Fumadocs)                                                                   |
| Website   | [`apps/website`](apps/website)     | [omnibase.tech](https://omnibase.tech)                                                                                        |

## Roadmap

OmniBase is in **alpha** and working toward its first beta. APIs may still change between minor versions; pin `[versions] api` in `omnibase.toml` (the default after `omnibase init`).

**Shipped**

- Auth on stock Ory Kratos with all settings in `omnibase.toml`
- Tenants, invitations, members, and custom per-tenant roles on stock Ory Keto
- Prisma schema and TypeScript RLS policies compiled to Atlas migrations
- PostgREST data API proxied through the API with session auth
- Storage with presigned URLs and short-lived S3 credentials
- Stripe config as code with live reconciliation, drift detection, and a Stripe proxy
- Email templates and send API
- Typed TypeScript and Go SDKs with namespaced facades
- Managed hosting: branches, workers deploys, custom domains, environment config, usage and logs

**Beta release** ([milestone](https://github.com/PhoenixSolutionsGroup/omnibase/milestone/3))

- Quickstart and guide examples updated for the SDK facade ([#277](https://github.com/PhoenixSolutionsGroup/omnibase/issues/277), [#278](https://github.com/PhoenixSolutionsGroup/omnibase/issues/278))
- Email, database workflow, and data API guides ([#283](https://github.com/PhoenixSolutionsGroup/omnibase/issues/283))
- Docs link checking and cleanup ([#282](https://github.com/PhoenixSolutionsGroup/omnibase/issues/282), [#284](https://github.com/PhoenixSolutionsGroup/omnibase/issues/284))

**Framework-agnostic auth and components** ([#285](https://github.com/PhoenixSolutionsGroup/omnibase/issues/285))

- Auth flow routes and session token exchange in the API, so any framework or language can log users in with the core SDK ([#286](https://github.com/PhoenixSolutionsGroup/omnibase/issues/286), [#287](https://github.com/PhoenixSolutionsGroup/omnibase/issues/287))
- A component library written once in Mitosis and generated for React, Vue, Svelte, Solid, Angular, and more ([#256](https://github.com/PhoenixSolutionsGroup/omnibase/issues/256))
- `@omnibase/nextjs`, `@omnibase/react`, and `@omnibase/shadcn` deprecated in favor of the above

**Planned**

- Cron triggers and queues for workers ([#280](https://github.com/PhoenixSolutionsGroup/omnibase/issues/280))
- Realtime database events ([#56](https://github.com/PhoenixSolutionsGroup/omnibase/issues/56))
- Keto relationships usable inside RLS policies ([#157](https://github.com/PhoenixSolutionsGroup/omnibase/issues/157))
- SQL editor, storage viewer, and email template studio in the dashboard ([#226](https://github.com/PhoenixSolutionsGroup/omnibase/issues/226), [#23](https://github.com/PhoenixSolutionsGroup/omnibase/issues/23), [#26](https://github.com/PhoenixSolutionsGroup/omnibase/issues/26))
- Stripe Connect in local development ([#250](https://github.com/PhoenixSolutionsGroup/omnibase/issues/250))

## Contributing

Issues and pull requests are welcome. To run the whole stack from this repo's source (the API with hot reload, the CLI from `src/`, and the dashboard, docs, and website dev servers), follow [SETUP.md](SETUP.md).

```bash
bun install
bun run test
bun run lint
bun run generate:sdk
```

`bun run generate:sdk` rebuilds the OpenAPI spec and regenerates the TypeScript and Go SDKs; run it after changing an API route. Commits follow [Conventional Commits](https://www.conventionalcommits.org), which drive per-package releases.

## License

OmniBase is licensed under [Apache 2.0](LICENSE). It bundles or runs third-party software under their own licenses; see [NOTICE](NOTICE) and [`licenses/`](licenses).
