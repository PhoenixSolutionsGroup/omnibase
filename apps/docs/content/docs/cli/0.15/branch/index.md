---
title: "Branch"
---

## Summary

Manage project branches

## Usage

```bash
omnibase branch
```

## Description

Provision, list, and deprovision project branches.

Each branch is an isolated environment with its own database, API, permissions, and workers. Use `new` to provision one, then reference it with `--env <branch>` on other commands.

## Subcommands

- [`new`](/cli/0.15/branch/new) — Create a new project branch
- [`ensure`](/cli/0.15/branch/ensure) — Provision a branch if it does not exist and wait for it
- [`env`](/cli/0.15/branch/env) — Export branch URLs and keys as environment variables
- [`list`](/cli/0.15/branch/list) — List local environments and project branches
- [`rm`](/cli/0.15/branch/rm) — Delete a project branch
