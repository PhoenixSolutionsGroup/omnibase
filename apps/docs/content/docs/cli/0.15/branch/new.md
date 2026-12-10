---
title: "New"
---

## Summary

Create a new project branch

## Usage

```bash
omnibase branch new
```

## Description

Provision a new branch (environment) for the project.

The project ID comes from `--project-id` or the `project_id` in omnibase.toml, and is prompted for if neither is set.

After: provisioning starts asynchronously. Once complete, use the branch with `--env <branch>` on other commands.

```bash
omnibase branch new --name staging
omnibase branch new --project-id proj_123 --name dev
```

## Options

- **`--project-id <id>`**
  Project ID
- **`--name <name>`**
  Branch name
