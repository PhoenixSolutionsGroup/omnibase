#!/usr/bin/env bash
set -euo pipefail

spec="${1:?usage: generate-base-go.sh <spec> <out>}"
out="${2:?usage: generate-base-go.sh <spec> <out>}"

mkdir -p "$out"

npx @openapitools/openapi-generator-cli generate \
  -i "$spec" \
  -g go \
  -o "$out" \
  --additional-properties=packageName=omnibase \
  --git-user-id=phoenixsolutionsgroup \
  --git-repo-id=omnibase/sdk/core/go
