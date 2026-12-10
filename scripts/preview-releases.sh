#!/bin/bash

# Preview what versions would be released without actually releasing

PACKAGES=(
  "sdk/react:react"
  "sdk/nextjs:nextjs"
  "components/shadcn:shadcn"
  "packages/cli:cli"
  "apps/api:api"
)

echo "========================================"
echo "Release Preview (dry-run)"
echo "========================================"
echo ""

for entry in "${PACKAGES[@]}"; do
  path="${entry%%:*}"
  name="${entry##*:}"

  echo "📦 $name ($path)"
  echo "----------------------------------------"

  cd "$path"
  npx semantic-release --dry-run 2>&1 | grep -E "(next release version|no release)" || echo "  No release triggered"
  cd - > /dev/null

  echo ""
done
