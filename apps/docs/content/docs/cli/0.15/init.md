---
title: "Init"
---

## Summary

Initialize a new omnibase project

## Usage

```bash
omnibase init
```

## Description

Scaffold an `omnibase/` directory with the project template files.

Creates `omnibase/omnibase.toml`, `omnibase/.env.local`, a Stripe config, the default `omnibase/db/` layout, and `omnibase/permissions/` with the base namespaces from the pinned API release's Git tag. If an `omnibase/` directory already exists the command exits without changing anything.

The generated `omnibase.toml` pins `api` to the latest published version. Auth, permissions, PostgREST, and Postgres resolve from that API release's platform requirements, so new projects don't pick up breaking images without an API bump. If Docker Hub can't be reached, `api` is pinned to `latest`, and `omnibase start` resolves the newest published API release before loading its platform requirements.

```bash
omnibase init
```

After: edit `omnibase/omnibase.toml`, add secrets to `omnibase/.env.local`, then run `omnibase start`.
