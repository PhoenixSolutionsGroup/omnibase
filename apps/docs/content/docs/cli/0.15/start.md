---
title: "Start"
---

## Summary

Start services and deployment dev servers

## Usage

```bash
omnibase start
```

## Description

Start the local control-plane services with Docker Compose, then spawn a dev server for every deployment configured under `[[deployments]]` in omnibase.toml. With no deployments configured it starts the control plane only.

The control plane runs in the foreground with `docker compose up`; container and dev-server logs are held back until the API reports ready, then stream normally. Press Ctrl+C to stop everything. Pass `-d` to start the containers detached (`docker compose up -d`) and stop them later with `omnibase stop`. Use `--verbose` to stream logs from the start. Each deployment directory runs `bun run dev` on `http://localhost:<port>` (default ports start at 8787 and increment per deployment).

Readiness is determined by the API's `/health/ready` endpoint (2 minute timeout). Once the API reports ready, a summary lists the URL of each service (API, data API, auth, Postgres, Adminer, Mailpit, storage) and each deployment dev server. If startup fails or times out, the buffered logs are printed.

Image versions: `api` is pinned under `[versions]` in omnibase.toml. Auth, permissions, PostgREST, and Postgres resolve from the pinned API release's platform requirements; override them under `[versions]` only when needed.

Environment variables: the dev-server processes receive the same resolved env as a cloud deploy — `process.env` → `omnibase/.env.<branch>` (and `omnibase/.env.local` for the local environment), plus the deployment's wrangler `[vars]` after `{VAR}` interpolation. See the env resolution model on the [`config`](/cli/config) page.

```bash
omnibase start
omnibase start -d
omnibase start --build
omnibase start --verbose
```

## Options

- **`--build`**
  Build images before starting containers
- **`-d, --detach`**
  Run containers in the background
- **`--verbose`**
  Stream container and dev-server logs from the start
