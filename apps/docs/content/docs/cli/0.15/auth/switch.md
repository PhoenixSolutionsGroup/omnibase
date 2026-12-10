---
title: "Switch"
---

## Summary

Change the active profile

## Usage

```bash
omnibase auth switch
```

## Description

Set which saved profile subsequent commands use.

With a `[profile]` argument the profile is switched directly. Without one, an interactive select shows all saved profiles with the current one marked.

Before: at least one profile must exist (see `omnibase auth login`).
After: commands resolve credentials from the active profile.

```bash
omnibase auth switch
omnibase auth switch acme-prod
```

## Arguments

- `profile`
