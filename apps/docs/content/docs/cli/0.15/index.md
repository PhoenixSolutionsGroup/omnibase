---
title: "CLI Reference"
---

# OmniBase CLI

OmniBase CLI - Manage Docker Compose services and environment configuration

## Usage

```
omnibase [command] [options]
```

## Global Options

- **`-V, --version`** — output the version number
- **`--env <environment>`** — Override environment for this command
- **`--mode <mode>`** — Docker compose mode: 'dev', 'test', 'perf-test', or 'default' (default: default)

## Commands

- [`init`](/cli/0.15/init) — Initialize a new omnibase project
- [`start`](/cli/0.15/start) — Start services and deployment dev servers
- [`stop`](/cli/0.15/stop) — Stop the Docker Compose services
- [`permissions`](/cli/0.15/permissions) — Manage Ory Keto permissions
- [`auth`](/cli/0.15/auth) — Manage authentication profiles
- [`stripe`](/cli/0.15/stripe) — Manage Stripe configuration
- [`email`](/cli/0.15/email) — Manage email templates
- [`migrate`](/cli/0.15/migrate) — Database migration management
- [`policy`](/cli/0.15/policy) — Database policy management
- [`typegen`](/cli/0.15/typegen) — Generate types from the database schema
- [`branch`](/cli/0.15/branch) — Manage project branches
- [`config`](/cli/0.15/config) — Manage cloud environment configuration
- [`workers`](/cli/0.15/workers) — Manage Cloudflare Workers deployments
- [`domains`](/cli/0.15/domains) — Manage account-level custom domains
- [`sync`](/cli/0.15/sync) — Sync local configuration to a remote environment
- [`docs`](/cli/0.15/docs) — Search and read the Omnibase documentation
