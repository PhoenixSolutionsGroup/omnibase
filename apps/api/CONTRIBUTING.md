# Contributing to OmniBase API

The API is a Go REST API built with the Gin framework and GORM, backed by PostgreSQL
with Row-Level Security, Ory Kratos/Keto for auth and permissions, Stripe for billing,
and S3-compatible storage.

## Running

```bash
# Development server (hot reload via air if configured)
go run ./cmd/server

# Build and run
go build -o api ./cmd/server && ./api
```

The server starts on port `8080` by default (configurable via `PORT`).

## OpenAPI documentation

Endpoint docs live in `docs/paths/` and `docs/schemas/`. Update them whenever you add
or modify handlers, routes, or models, and add path references to `docs/info.yaml`.

Validate after changes:

```bash
cd apps/api && npm run openapi:lint
cd apps/api && npm run openapi:bundle
```

**Never modify the `version` field in `docs/info.yaml`.**

## SDK generation

From the repo root:

```bash
bun run generate:sdk
```

Run this after changing an API route to regenerate the TypeScript and Go SDKs.

## Testing

From `apps/api/`:

```bash
make test               # unit + integration + e2e (testcontainers stack)
make test-unit          # unit only
make test-integration   # integration only
make test-e2e           # end-to-end only
```

Integration tests hit the live API through the generated Go SDK against the
testcontainers stack (`tests/testenv`).

## Code conventions

- Use `handlers.NewSuccessResponse()`, `handlers.NewBadRequestResponse()`, etc. for
  HTTP responses — never raw `ctx.JSON()`.
- Follow the handler → service → model separation pattern.
- Use structured logging with context values instead of inline comments:
  `logger.Logger.Info("Creating tenant", "user_id", userId, "tenant_name", name)`.
- New routes need a handler, route registration, OpenAPI docs (`docs/schemas/` and
  `docs/paths/`), and a reference in `docs/info.yaml`.

## Commit style

Commits follow [Conventional Commits](https://www.conventionalcommits.org). Do not
use `feat!:` or `BREAKING CHANGE` while the project is in beta.
