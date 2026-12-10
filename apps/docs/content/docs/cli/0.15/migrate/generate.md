---
title: "Generate"
---

## Summary

Generate migration files from Prisma schema + RLS policies

## Usage

```bash
omnibase migrate generate
```

## Description

Generate migration SQL by diffing the Prisma schema against the applied migration history, then appending RLS policy changes.

Use this as the primary way to create schema migrations. It uses a shadow database to replay the migration history and produce deterministic up/down diffs. RLS policies from `omnibase/db/policies/` are appended to the migration.

Before: ensure your Prisma schema is up to date and a PostgreSQL instance is available for the shadow database.
After: migration files are created in the migrations directory. Run `push` to apply them.

```bash
omnibase migrate generate
omnibase migrate generate --name add_billing
```

## Options

- **`--db-url <url>`**
  Database URL (defaults to postgresql://postgres:postgres@localhost:5432)
- **`-d, --dir <directory>`** (default: `omnibase/db/migrations`)
  Directory containing migration files
- **`-s, --schema-dir <director>`** (default: `omnibase/db/schema`)
  Directory containing prisma schema file
- **`-p, --policy-dir <directory>`** (default: `omnibase/db/policies`)
  Directory containing Omnibase policy definitions
- **`-n, --name <name>`**
  Migration name
- **`--api-url <url>`**
  OmniBase API URL used to load platform migrations
- **`--service-key <key>`**
  OmniBase service key used to load platform migrations
