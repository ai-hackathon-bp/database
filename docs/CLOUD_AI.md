# DeepSeek cloud AI

The default live deployment uses **OpenRouter `deepseek/deepseek-v4.1-flash`** for shopping-list text/image extraction, receipt recognition and personalized product matching. Official model metadata was verified on 2026-12-05: text and image inputs, text output, structured JSON support. No user-device model, GPU or model download is required.

## Start

Clone backend, frontend and database side by side. Copy `.env.example` to ignored `.env`, set `OPENROUTER_API_KEY` privately, and set administrator credentials. Never commit the key or put it in a `VITE_` variable. Then run:

```sh
sh scripts/start-live-data.sh
# equivalent:
docker compose -f compose.yaml -f compose.live.yaml -f compose.cloud.yaml up -d --build --wait
```

Windows: `./scripts/start-live-data.ps1 -BackendPort 8081` on this workstation (8080 belongs to another project). The private key belongs to the backend server. End users do not install an AI runtime. Base `compose.yaml` remains an explicit mock/test deployment for CI; the cloud overlay selects the real provider and fails configuration if the key is missing. Legacy local inference is optional through `--local` / `-LocalAi`; `--mock` / `-Mock` is only for deterministic tests.

## Processing and privacy

The user explicitly requested cloud processing. Capture, receipt upload, sources and footer UI identify cloud AI. The server sends metadata-stripped bounded JPEG pixels, submitted list text, compatible real catalog candidates and only the requesting owner's relevant saved defaults/confirmed purchase context to OpenRouter and its DeepSeek provider. It does not send account passwords, the whole database, other users' history or precise location. Uploads are never exposed at public URLs. Each request is stateless; owner preferences remain in MariaDB.

The API key is read from private server configuration, sent only in the Authorization header to the fixed HTTPS OpenRouter endpoint, and is never returned through application APIs. No model request/response body is logged. Provider error bodies are discarded; errors shown to users are sanitized. Redirects are not followed. Image metadata is stripped before sending. Local upload retention remains configurable; external processing follows OpenRouter/provider policies. Requests set `provider.data_collection=deny`; this is not a promise of zero retention. No external storage or deletion guarantee is invented.

The model has no tools and cannot update purchase evidence or prices. Backend validates strict response shape, candidate membership, quantities and amounts. Users review receipt matches before confirmation. Confirmed evidence scoring, rejection/dietary constraints and BigDecimal basket arithmetic remain deterministic; DeepSeek interprets that personal context to select the closest suitable actual catalog products.

## Failure and provenance

`matchingProvider` is `openrouter/deepseek/deepseek-v4.1-flash`; match types are `CLOUD_AI_PERSONALIZED` and `CLOUD_AI_GUESS`. Historical local provenance remains readable. No cloud error silently falls back to local AI or mock output. Manual correction and explicit catalog choices remain available.

Four concurrent cloud requests maximum; overload/upstream rate limits return 429. Text calls have at most 55 seconds; image calls default to 90 seconds (configurable up to 180). Response bodies are limited to 128 KiB with a whole-request deadline. Strict JSON schemas and 1,500 text / 3,500 image output-token caps bound processing. At most two retries for transient network/429/5xx failures within the same total deadline; Retry-After is respected. Retries can incur provider charges. Credit/authentication/model outages return a sanitized 503.

## Verification

```sh
cd ../frontend
AI_PROVIDER=openrouter node scripts/verify-personalized-ai.mjs
AI_PROVIDER=openrouter node scripts/verify-local-ai.mjs
```

These invoke real billed inference on disposable test users and synthetic image content. The second script's historical filename is retained; `AI_PROVIDER` selects the expected provenance. Tests cover Hungarian quantities, different owner defaults, image/receipt extraction, confirmed learning and deduplication. No real credentials or responses belong in Git. See the task handoff for observed results.

Primary references: [model](https://openrouter.ai/deepseek/deepseek-v4.1-flash), [structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs), [image understanding](https://openrouter.ai/docs/guides/overview/multimodal/image-understanding).
