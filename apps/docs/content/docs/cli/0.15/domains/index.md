---
title: "Domains"
---

## Summary

Manage account-level custom domains

## Usage

```bash
omnibase domains
```

## Description

Add, validate, and attach custom domains (e.g. `example.com` or `*.example.com`) to workers.

Domains are account-level: add one, point your DNS records at it, wait for activation with `status`, then attach it to a worker with `attach`.

## Subcommands

- [`add`](/cli/0.15/domains/add) — Add a custom domain
- [`list`](/cli/0.15/domains/list) — List account-level custom domains
- [`rm`](/cli/0.15/domains/rm) — Remove a custom domain
- [`status`](/cli/0.15/domains/status) — Poll domain status until active
- [`attach`](/cli/0.15/domains/attach) — Attach a validated domain to a worker
- [`detach`](/cli/0.15/domains/detach) — Detach a domain from a worker
