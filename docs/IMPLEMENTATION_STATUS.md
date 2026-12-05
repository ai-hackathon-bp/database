> Current 2026-12-05 live-data-01: GVH real shops/catalog/exact prices, six official-retailer collectors, daily refresh scripts/schedule, administrator workbench and clipboard upload are implemented. Backend **70 tests**, frontend **13 tests**, production builds and live browser smoke passed. See [LIVE_DATA.md](LIVE_DATA.md) and [the handoff](handoffs/2026-12-05-live-data-01.md) for verified scope, bounds, counts and remaining provider access limits. The older checklist below is historical; its live-feed and AI blockers have been superseded.

> 2026-12-05 update: local-ai-01 adds actual local Ollama vision and constrained catalog matching, guest-first mobile UX, and a fourth ai-runtime repository. See the latest local-ai-01 handoff for verification and commits. The original implementation checklist below describes the earlier mock baseline.

# Implementation status

Verified locally on 5 December 2026 (Europe/Budapest).

## Working vertical slice

- Java 21 Spring Boot backend, MariaDB 11.4, Flyway migrations, React/TypeScript/Vite frontend, and production Nginx reverse proxy.
- Docker Compose startup, three healthy services, persistent database and private upload volumes, non-root backend runtime.
- BCrypt registration/login, isolated demo sessions, CSRF, HTTP-only cookies, owner-scoped records and admin-only operations.
- Onboarding, saved language/location/dietary settings, historical multi-image receipt upload and optional skip.
- Camera/image/manual shopping-list entry, honest fixture-only mock extraction, editable intentions and human confirmation.
- Catalog with Hungarian/English aliases, exact barcode lookup, evidence-based personalized product choices and hard brand/dietary filters.
- 108 synthetic catalog products; 12 synthetic Budapest stores across 11 chains; 1,295 initial synthetic price observations.
- BigDecimal arithmetic, g/kg and ml/L conversion, piece/multipack rounding, deposits, conditional-price exclusion, freshness and comparable savings.
- Full/partial/confirmed-missing coverage, synchronized list/map selection, mobile modes and details sheet, usable list with offline tiles.
- Real alternative-product recalculation, selected-store shopping sessions, checklist and persistent receipt reminders.
- Receipt drafts, correction, reconciliation, user-scoped SHA-256 deduplication, transactional confirmation and durable purchase events.
- Structured inferred/explicit preferences, evidence links, rejection, reset cutoff, receipt deletion and account/file deletion.
- Typed contracts for all five mock AI providers, validated write DTOs, Swagger/OpenAPI, correlation IDs and structured logs.
- CSV/JSON price imports with row errors, idempotency, immutable history and protection against older imports replacing newer current observations.
- Opt-in OFF metadata, Open Prices observation and Overpass store adapters, isolated provenance caches, scheduling, retries, source monitoring and per-source freshness overrides.
- README, architecture/sequence/entity diagrams, API, source research, AI replacement guide, learning model, limitations, fixtures, demo script and GitHub Actions workflow.

## Verification results

| Check | Result |
| --- | --- |
| Java 21 compilation / Maven package | Passed in the Maven Java 21 container |
| Backend JUnit tests | **38 passed**, 0 failures, 0 errors, 0 skipped |
| MariaDB Testcontainers | **16 integration tests passed** as part of the 38 tests |
| Frontend Vitest | **8 passed**, 0 failures |
| TypeScript + Vite production build | Passed locally and in Docker |
| Frontend dependency audit during clean Docker install | **0 reported vulnerabilities** |
| Production Docker builds | Backend and frontend images built successfully |
| Compose health | MariaDB, backend and frontend all healthy |
| Playwright against production containers | **2 passed**: complete learning loop and arbitrary-image/deduplication behavior |
| Responsive inspection | Desktop home/comparison/twin and 390 px mobile screenshots inspected; no horizontal overflow in mobile check |
| Real process restart | Five confirmed receipts and three Pepsi evidence records survived replacing the host backend with the Docker backend; signing in again still resolves cola to Pepsi |
| Required basket scenario | B 3,690 HUF, C 3,990 HUF, A 4,290 HUF; 600 HUF savings vs A; D's 1,990 HUF partial subtotal does not win |
| Public OFF probe | Successful documented barcode lookup (status 1) using a public example barcode |
| Public Open Prices probe | Successful bounded GET; verified `size` parameter and `items` response against official schema |
| Public Overpass probe | Endpoint returned an upstream database/socket runtime error instead of JSON; live discovery could not be verified |

Tests also cover package rounding, mismatched dimensions, loyalty/online/expired/stale prices, Hungarian normalization, explicit overrides, rejected products, exact identifiers, receipt confirmation idempotency, absence of learning before confirmation, ownership/CSRF/admin checks, imported row errors, duplicate imports, source failures and isolated external caches.

The app is left running at **http://localhost:5173** with the backend at port 8080. Start/rebuild with `docker compose up --build`; stop without deleting persistent data with `docker compose down`.

## Remaining integration blockers and next work

1. Obtain verified permitted GVH or primary-retailer data access and implement the source-specific mapping. Current retailer/aggregator scaffolds remain disabled.
2. Replace AI mocks only in the next authorized AI phase, preserving typed contracts, human review and privacy boundaries. No actual OCR/LLM is integrated now.
3. Verify Overpass store synchronization when its upstream database is available. The adapter detects malformed/incomplete responses and preserves existing stores.
4. Review ODbL/mixed-data distribution requirements and build a curator workflow before promoting OFF/Open Prices records into the curated catalog/current offers.
5. Improve package-hint parsing, explicit brand/package controls, typed REST read DTOs and generated frontend API types.
6. Finish Hungarian UI translation and history pagination UI. Preferred language and Hungarian list parsing already persist/work.
7. For public production scale: persistent/shared sessions, multi-instance source locks, stronger image transcoding/scanning and account recovery.

See `MOCKS_AND_LIMITATIONS.md` for precise boundaries. Advanced price sensitivity, predictive shopping, walking/driving routes, multi-store optimization, household sharing, membership profiles and web push are intentionally deferred.

## Workspace and environment

The local implementation started in three empty checkouts (`backend`, `frontend`, `database`). GitHub already contained bootstrap commits; the publishing integration preserves both histories. The three repository boundaries remain intact. The `database` repository is now the shared entry point for Compose, environment configuration, documentation, fixtures and the cross-repository CI workflow. Clone all three repositories side by side and run `docker compose up --build` from `database`. Backend and frontend also have their own build/test workflows.

The host had Java runtimes but no Java compiler, so compilation used a Java 21 JDK container. The missing Compose v2 plugin was installed so the documented `docker compose` command works. Temporary host preview processes were stopped after the production containers became healthy. No external application deployment is part of publishing these repositories.
