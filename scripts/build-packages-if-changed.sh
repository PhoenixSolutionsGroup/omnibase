#!/usr/bin/env sh
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$ROOT_DIR"

BASE="$1"
HEAD="${2:-HEAD}"

if [ -z "$BASE" ] || ! git cat-file -e "$BASE^{commit}" 2>/dev/null; then
  echo "No valid base commit; installing dependencies and building all packages..."
  bun install --frozen-lockfile
  bun run build:packages
  exit 0
fi

CHANGED=$(git diff --name-only "$BASE" "$HEAD")

if [ -z "$CHANGED" ]; then
  echo "No changes; skipping build:packages"
  exit 0
fi

if printf '%s\n' "$CHANGED" | grep -qE '^(bun\.lockb|package\.json)$'; then
  echo "Root dependencies changed; installing dependencies and building all packages..."
  bun install --frozen-lockfile
  bun run build:packages
  exit 0
fi

has() { printf '%s\n' "$CHANGED" | grep -qE "$1"; }

PLAN=""
if has '^sdk/core/js/'; then PLAN="$PLAN sdk/core/js"; fi
if has '^sdk/framework/react/'; then PLAN="$PLAN sdk/framework/react"; fi
if has '^sdk/framework/nextjs/'; then PLAN="$PLAN sdk/framework/nextjs"; fi
if has '^sdk/component/shadcn/'; then PLAN="$PLAN sdk/component/shadcn"; fi
if has '^packages/cli/'; then PLAN="$PLAN packages/cli"; fi

if [ -z "$PLAN" ]; then
  echo "No package sources changed; skipping build:packages"
  exit 0
fi

echo "Installing dependencies..."
bun install --frozen-lockfile

for pkg in $PLAN; do
  echo "Building $pkg..."
  bun run --cwd "$pkg" build
done
