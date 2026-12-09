#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$script_dir/.." && pwd)"

cd "$root"
exec go -C packages/openapi-facade run . -c ../../openapi-facade.toml "$@"
