---
title: "Rm"
---

## Summary

Remove a custom domain

## Usage

```bash
omnibase domains rm
```

## Description

Remove a custom domain by ID and detach it from all workers.

Use `omnibase domains list` to find the domain ID.

```bash
omnibase domains list --env dev
omnibase domains rm dom_123 --env dev
```

## Arguments

- `domain-id (required)`
