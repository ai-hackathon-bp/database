#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
for repo in backend frontend ai-runtime; do
  [ -d "../$repo" ] || { echo "Clone ai-hackathon-bp/$repo alongside database first." >&2; exit 1; }
done
[ -f .env ] || cp .env.example .env
export BACKEND_PORT="${BACKEND_PORT:-8080}"
set -- docker compose -f compose.yaml -f compose.ai.yaml "$@"
"$@" up -d --build --wait --wait-timeout 1800
echo 'BasketTwin ready: http://localhost:5173'
"$@" exec ollama ollama list
