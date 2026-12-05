#!/bin/sh
set -eu
cd "$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
# Additional Compose overlays may be passed, for example -f compose.ai.yaml.
exec docker compose -f compose.yaml -f compose.live.yaml "$@" up -d --build --wait
