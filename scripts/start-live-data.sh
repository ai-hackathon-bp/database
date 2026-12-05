#!/bin/sh
set -eu
cd "$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
# Real local AI is the default. --mock is only for deterministic tests.
if [ "${1:-}" = "--mock" ]; then
  shift
  export AI_PROVIDER=mock
else
  set -- -f compose.ai.yaml "$@"
fi
exec docker compose -f compose.yaml -f compose.live.yaml "$@" up -d --build --wait
