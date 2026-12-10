---
title: "Attach"
---

## Summary

Attach a validated domain to a worker

## Usage

```bash
omnibase domains attach
```

## Description

Attach an activated account-level domain to a worker on the current branch.

`--worker` is required and names the deployment (matching a `[[deployments]]` name in omnibase.toml). For wildcard domains use `--hostname` to choose the concrete hostname to route.

Before: the domain must be active (see `omnibase domains status`).

```bash
omnibase domains attach dom_123 --worker api --env dev
omnibase domains attach dom_123 --worker api --hostname www.example.com --env dev
```

## Arguments

- `domain-id (required)`

## Options

- **`--worker <name>`** (required)
  Worker deployment name
- **`--hostname <hostname>`**
  Concrete hostname to route (required for wildcard domains)
