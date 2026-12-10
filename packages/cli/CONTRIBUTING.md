# Contributing to @omnibase/cli

The CLI is a Bun project that runs the local stack, migrations, config sync, and
managed-hosting commands. It is developed straight from `src/` with no build step
required for iteration.

## Install dependencies

```bash
bun install
```

## Run

Run the CLI straight from TypeScript:

```bash
bun run src/index.ts
```

Or build first:

```bash
bun run build
bun run dist/index.js
```

## Building

```bash
bun run build
```

## Commit style

Commits follow [Conventional Commits](https://www.conventionalcommits.org), which
drive per-package releases. Do not use `feat!:` or `BREAKING CHANGE` while the
project is in beta.
