---
title: "Fix"
---

## Summary

Add missing required relations and permits

## Usage

```bash
omnibase permissions fix
```

## Description

Fetch the namespaces the running API requires from `/api/v1/permissions/requirements` and add any missing `related` relations and `permits` to the classes in `omnibase/permissions/`.

Members are inserted with the TypeScript compiler API using the bodies and JSDoc metadata from the API's own namespace files. Existing members are never removed or rewritten. Namespace files that do not exist yet are written in full.

```bash
omnibase permissions fix
omnibase permissions fix --env dev
```
