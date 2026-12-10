# Contributing to OmniBase

Issues and pull requests are welcome. To run the whole stack from this repo's source
(the API with hot reload, the CLI from `packages/cli/src`, and the dashboard, docs,
and website dev servers), follow [SETUP.md](SETUP.md).

## Prerequisites

- [Bun](https://bun.sh)
- [Docker](https://docs.docker.com/get-docker/) with Compose v2 (for the full stack)

## Install dependencies

```bash
bun install
```

## Test, lint, and generate

```bash
bun run test
bun run lint
bun run generate:sdk
```

`bun run generate:sdk` rebuilds the OpenAPI spec and regenerates the TypeScript and
Go SDKs; run it after changing an API route.

## Commit style

Commits follow [Conventional Commits](https://www.conventionalcommits.org), which
drive per-package releases:

- `feat:` — user-facing feature (minor bump)
- `fix:` — user-facing bug fix (patch bump)
- `chore:` / `ci:` — internal, no version bump
- `docs:` — documentation only
- `refactor:` — no behavior change

Do not use `feat!:` or `BREAKING CHANGE` while the project is in beta.

## Pull requests

- Open a PR against the default branch.
- Include a description of what changed and why.
- Reference the issue it fixes (`Fixes #`).
- Keep tests passing locally and update docs for user-facing changes.
- A maintainer will squash-merge using the conventional-commit subject.
