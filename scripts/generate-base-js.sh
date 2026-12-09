#!/usr/bin/env bash
set -euo pipefail

spec="${1:?usage: generate-base-js.sh <spec> <out>}"
out="${2:?usage: generate-base-js.sh <spec> <out>}"

mkdir -p "$out"

npx @openapitools/openapi-generator-cli generate \
  -i "$spec" \
  -g typescript-fetch \
  -o "$out" \
  --additional-properties=supportsES6=true,npmName=@omnibase/core-js \
  --git-user-id=PhoenixSolutionsGroup \
  --git-repo-id=omnibase
