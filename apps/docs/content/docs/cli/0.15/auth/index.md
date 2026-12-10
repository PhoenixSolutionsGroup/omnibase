---
title: "Auth"
---

## Summary

Manage authentication profiles

## Usage

```bash
omnibase auth
```

## Description

Authenticate with OmniBase Cloud and manage the local profiles that cloud commands use.

Start with `login` to verify an API key and save a profile, then use `switch`, `profiles`, and `logout` to manage saved credentials.

## Subcommands

- [`login`](/cli/0.15/auth/login) — Authenticate with an API key and save a profile
- [`logout`](/cli/0.15/auth/logout) — Remove saved authentication profiles
- [`switch`](/cli/0.15/auth/switch) — Change the active profile
- [`profiles`](/cli/0.15/auth/profiles) — List saved authentication profiles
