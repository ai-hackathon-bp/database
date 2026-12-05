# Shopping Twin implementation contract

Task: `shopping-twin-02`, 2026-12-05. Current user-facing name: **Shopping Twin**.
Internal Java package, Docker project, database names, existing browser recovery cookies and volumes retain their identifiers to preserve data.

## Prices and matching

Backend Flyway V15 owns `eligible_product_offers`. Every searchable/matched product needs an identity that has not been quarantined and at least one positive HUF quote with an identified source, scope, current validity and observation within the configured freshness policy. `PRICE_STALE_THRESHOLD_HOURS` defaults to 48; `SOURCE_STALE_HOURS` overrides specific sources. Java and SQL use UTC. These currency/price calculations currently support HUF only.

`currentOffer` includes amount, currency, deposit, sourceId/sourceUrl, observedAt/validUntil, retailer, priceScope, synthetic and comparisonEligible. Physical prices exclude membership, coupons, multibuy, unspecified conditions and confirmed missing stock. Retailer listings retain their scope/disclaimer; chain minima and online quotes never count as a specific physical store quote. Current offers must agree with their observation's product and store IDs.

Search, candidate retrieval, saved alternatives and favorites recheck the same eligibility view. A historical product remains readable with `purchasable=false` and no offer. `catalog_active` continues to mean identity validity; `price_eligible` is a maintained eligibility snapshot, never the sole read guard. Zero/negative/missing price imports are rejected; legacy invalid observations are quarantined without deleting receipts/history. Existing identity deduplication remains source-scoped; uncertain cross-retailer matches are not merged by name.

Matching uses owner context, current constraints, historical anchors and a configurable 10–30 priced shortlist (`AI_CANDIDATE_LIMIT=24`). DeepSeek receives only that bounded context; backend validates returned IDs, constraints, evidence and current price again before saving. Explicit manual product choices remain authoritative when compatible. The 120-second, maximum-512-entry cache includes owner, Twin version, full bounded input and current offer evidence; expired prices are revalidated even on hits. Ambiguous intentions without history remain editable and unresolved. Shopping review now has a dedicated priced-products step before location and map comparison.

## Persistent learning and controls

Confirmed receipt transactions create idempotent purchase events, deterministic statistics/intent evidence and a versioned `twin_learning_jobs` row. A scheduled worker reads committed evidence, calls the configured model outside a database transaction, validates product/receipt references, then persists `twin_semantic_profiles` only if the owner version still matches. Failed jobs retry at most three attempts; a restart recovers abandoned running jobs, and an interrupted final attempt becomes FAILED instead of remaining RUNNING. Reset/deletion increments the version so in-flight stale responses cannot repopulate old preferences.

The model considers at most 100 recent events and proposes at most eight product/brand/variant/package/intent patterns. Occasional, emerging and repeated labels derive from actual distinct receipt counts, not invented percentages. Numerical frequency, recency, spending, paid-price ranges, co-purchases and accepted substitutions remain database-derived. Substitutions are stored as observations but do not count as evidence for habitual product preference. Observed dietary tags are not inferred health or dietary restrictions; explicit dietary settings remain authoritative.

Validated semantic associations affect subsequent candidate scores. Users can replace/remove associations, prefer/reject products, prefer/remove brands, favorite stores, reset learning and delete purchase history. The profile separates unavailable historical favorites from currently priced favorites. Guest ownership and all existing receipt ownership checks remain enforced.

Additional routes: `GET /api/v1/profile`, `GET /api/v1/digital-twin/{summary,favorite-products,favorite-stores,learned-associations}`, `PATCH /api/v1/digital-twin/{learned-associations,brand-preferences,favorite-stores}`, `POST /api/v1/digital-twin/rebuild`, `DELETE /api/v1/digital-twin/purchase-history`. Existing preference/reset endpoints remain compatible. `POST /api/v1/receipts/{id}/reopen` with the current `version` withdraws learning evidence and returns a confirmed receipt to review; normal edit/confirmation then rebuilds evidence once. Confirmation now requires `{confirmed:true, version:<reviewed receipt version>}`; stale confirmations return 409, including after correction. The UI sends the PATCH response version. Admin-only: `GET /api/v1/admin/data-quality`, `POST /api/v1/admin/catalog/validate`.

## Bounded ingestion

A durable catalog frontier can span many executions; a single execution is always bounded. Defaults: 150 pages, 200 actual HTTP requests, 600 seconds, discovery depth 3, 3 consecutive no-progress pages. Configure `LIVE_CRAWL_MAX_PAGES`, `LIVE_MAX_REQUESTS`, `LIVE_MAX_RUNTIME_SECONDS`, `LIVE_MAX_DEPTH`, `LIVE_MAX_NO_PROGRESS`. Existing `LIVE_MAX_PAGES` remains a separate sample-diagnostic limit.

`catalog_crawl_executions` records counts and stop reason. A source lease is acquired before mutating its frontier. HTTP accounting includes seed, robots, redirects, authorization and retries. HTTP/network/body timeouts remain bounded; 403 stops the source, 429 records rate limiting and respects source cooldown. Network/5xx requests have at most two retries. No login, CAPTCHA or anti-bot restriction is bypassed. Stopping for a budget preserves completed pages and leaves pending work resumable; failed refreshes retain good historical prices.

Stop reasons include COMPLETED, MAX_PAGES_REACHED, MAX_REQUESTS_REACHED, MAX_RUNTIME_REACHED, MAX_DEPTH_REACHED, REPEATED_CURSOR, REPEATED_CONTENT, NO_NEW_PRODUCTS, RATE_LIMITED, SOURCE_BLOCKED, SOURCE_ERROR and CANCELLED. A partial execution must never claim complete source coverage. The next daily/manual execution resumes its frontier; each new execution renews failed-page attempts while preserving DONE pages; request retries remain bounded within each execution.

## Deployment and demonstration

See [CLOUD_AI.md](CLOUD_AI.md) for private OpenRouter configuration and [AVATAR.md](https://github.com/ai-hackathon-bp/frontend/blob/main/docs/AVATAR.md) in a sibling checkout for the lazy WebGL avatar. Portable Windows startup: `./scripts/start-live-data.ps1 -BackendPort 8081`; Linux: `sh scripts/start-live-data.sh`. The private `.env`, model weights, user uploads and local screenshots are excluded from Git. Preserve existing named volumes; do not use `down -v` to update.

For deterministic browser regression use base Compose with `AI_PROVIDER=mock`; for actual AI verification use the cloud overlay. Never report mock fixtures as live AI or synthetic offers as actual retailer prices. Final deployment/test evidence is recorded separately in the task handoff.
