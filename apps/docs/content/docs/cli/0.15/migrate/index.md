---
title: "Migrate"
---

## Summary

Database migration management

## Usage

```bash
omnibase migrate
```

## Description

Create, apply, and roll back database migrations.

Use `new` to scaffold a blank migration file, `generate` to produce migration SQL from your Prisma schema and RLS policies, `status` to list applied and pending migrations, `push` to apply pending migrations to the database, `reset` to drop and re-apply everything, and `down` to roll back applied migrations.

## Subcommands

- [`new`](/cli/0.15/migrate/new) — Create a new database migration
- [`push`](/cli/0.15/migrate/push) — Apply pending migrations to the database
- [`status`](/cli/0.15/migrate/status) — Show applied and pending migrations
- [`reset`](/cli/0.15/migrate/reset) — Drop all tables and re-apply all migrations (destructive)
- [`generate`](/cli/0.15/migrate/generate) — Generate migration files from Prisma schema + RLS policies
- [`down`](/cli/0.15/migrate/down) — Roll back one or more applied migrations
