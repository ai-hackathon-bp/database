#!/bin/sh
set -eu
cd "$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
# Server-side DeepSeek is the default. --mock is only for deterministic tests.
if [ "${1:-}" = "--mock" ]; then
  shift
  export AI_PROVIDER=mock
elif [ "${1:-}" = "--local" ]; then
  shift
  set -- -f compose.ai.yaml "$@"
else
  set -- -f compose.cloud.yaml "$@"
fi
exec docker compose -f compose.yaml -f compose.live.yaml "$@" up -d --build --wait
