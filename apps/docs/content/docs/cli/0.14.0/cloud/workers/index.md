---
title: "Workers"
---

## Summary

Manage Cloudflare Workers deployments

## Usage

```bash
omnibase cloud workers
```

## Description

Deploy and inspect the Workers deployments defined in omnibase.toml.

Each deployment maps to a directory containing a `wrangler.toml`, `wrangler.jsonc`, or `wrangler.json`. `deploy` ships a deployment to the managed hosting cloud; `list` shows what is currently deployed for a branch.

## Subcommands

- [`deploy`](/cli/0.14.0/cloud/workers/deploy) — Deploy workers to Cloudflare via managed hosting
- [`list`](/cli/0.14.0/cloud/workers/list) — List deployed workers for a branch
