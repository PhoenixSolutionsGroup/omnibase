#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$SCRIPT_DIR/.."
SDK_DIR="$ROOT/sdk/js"

VERSION="${SDK_VERSION:-}"
if [ -z "$VERSION" ] || [ "$VERSION" = "0.0.0-dev" ]; then
  VERSION=$(npm view @omnibase/sdk version)
fi

if [ -z "$VERSION" ] || [ "$VERSION" = "0.0.0-dev" ]; then
  echo "Error: could not resolve a published @omnibase/sdk version"
  exit 1
fi

jq --arg v "$VERSION" '.version = $v' "$SDK_DIR/package.json" > "$SDK_DIR/package.json.tmp"
mv "$SDK_DIR/package.json.tmp" "$SDK_DIR/package.json"

cd "$ROOT" && bun install --ignore-scripts

echo "Stamped @omnibase/sdk workspace version to $VERSION"
