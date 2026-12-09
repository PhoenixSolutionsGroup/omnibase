---

## title: "Status"

## Summary

Show applied and pending migrations

## Usage

```bash
omnibase db migrate status
```

## Description

Compare the local migration directory with the selected environment and print applied and pending migrations.

The API validates the upload, checks Atlas checksums, and detects out-of-order migration files before reporting status.

## Options

- **`-d, --dir <directory>`** (default: `omnibase/db/migrations`)
  Directory containing migration files
