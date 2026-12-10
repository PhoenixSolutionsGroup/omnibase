---
title: "List"
---

## Summary

List local environments and project branches

## Usage

```bash
omnibase branch list
```

## Description

List the environments available to this project: local environments from `omnibase/.env.local`, and the project's cloud branches with their status and API URL when a profile and `project_id` are configured.

Before: `project_id` must be set in omnibase.toml (or passed with `--project-id`) and a profile must be configured to show cloud branches; local environments are always shown.

```bash
omnibase branch list
omnibase branch list --project-id proj_123
```

## Options

- **`--project-id <id>`**
  Project ID
