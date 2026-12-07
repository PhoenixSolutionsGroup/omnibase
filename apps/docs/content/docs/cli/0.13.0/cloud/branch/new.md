---
title: "New"
---

## Summary

Create a new project branch

## Usage

```bash
omnibase cloud branch new
```

## Description

Provision a new branch (environment) for the project.

The project ID comes from `--project-id` or the `project_id` in omnibase.toml, and is prompted for if neither is set. Plan, Postgres, and region default to pickers fed by the managed hosting plans endpoint.

After: provisioning starts asynchronously. Once complete, use the branch with `--env <branch>` on other commands.

```bash
omnibase cloud branch new --name staging
omnibase cloud branch new --project-id proj_123 --name dev --region eu --plan shared_tier --postgres postgres_shared
```

## Options

- **`--project-id <id>`**
  Project ID
- **`--name <name>`**
  Branch name
- **`--region <region>`**
  Region ID (e.g. eu, syd)
- **`--plan <id>`**
  Plan ID (e.g. shared_tier)
- **`--postgres <id>`**
  Postgres ID (e.g. postgres_shared)
