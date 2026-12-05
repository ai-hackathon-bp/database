# Shopping Twin

**Your shopping list. Your preferences. Your best prices.**

A Java 21 / Spring Boot modular monolith, React + TypeScript frontend, and MariaDB application for the AI Builders Hackathon. The receipt-to-preference feedback loop is persisted; server-side DeepSeek V4.1 Flash through OpenRouter reads shopping lists and receipts and suggests compatible catalog products. Price arithmetic and evidence counts remain deterministic; a durable model worker validates semantic patterns from confirmed purchases. Cloud mode requires a private server-side OpenRouter API key; users need no local AI runtime.

## Real shops, products and prices

For current public-source observations and the developer workbench, follow [Live retail data and daily refresh](docs/LIVE_DATA.md). From this repository run `sh scripts/start-live-data.sh` (Windows: `./scripts/start-live-data.ps1`), then sign in as the configured administrator at `/account` and open `/dev`. The live scripts enable DeepSeek cloud AI for typed lists and images by default (`--mock` / `-Mock` is available for tests). A durable frontier traverses public catalog pages over bounded executions: at most 150 pages, 200 requests and 10 minutes per source by default, then resumes on the next refresh. The live overlay refreshes at 06:15 Europe/Budapest daily while the backend runs and refreshes on startup. It keeps existing data and volumes.

Shopping-list and receipt upload screens accept copied images with **Ctrl+V / ⌘V** or **Paste an image**, alongside file/camera input.

## Start with DeepSeek cloud AI

Set `OPENROUTER_API_KEY` in the ignored database `.env`, then run `sh scripts/start-live-data.sh` or `./scripts/start-live-data.ps1`. See [cloud setup and processing boundaries](docs/CLOUD_AI.md). The key never belongs in the browser or Git.

## Shopping Twin profile and verification

The `/profile` page shows a lazy interactive WebGL avatar, actual priced favorites, purchase evidence, semantic associations and correction/reset/privacy controls. Shopping review now includes a priced-product step before the map. Read [the implementation contract](docs/SHOPPING_TWIN.md) and [the final handoff](docs/handoffs/2026-12-05-shopping-twin-02.md).

Windows on this PC: `./scripts/start-live-data.ps1 -BackendPort 8081`. The frontend is http://localhost:5173. For the actual two-owner receipt/learning test, run `AI_PROVIDER=openrouter RESTART_BACKEND=1 node scripts/verify-shopping-twin.mjs` from frontend (PowerShell: set the two `$env:` variables separately). The script uses labelled synthetic receipt images, real provider calls and real catalog prices; its test owners are deleted afterward. Restart verification is optional and applies only to the local `baskettwin-backend-1` container.

## Optional legacy local AI

Clone `backend`, `frontend`, `database` and `ai-runtime` from https://github.com/ai-hackathon-bp as sibling directories. From `database`:

- Windows NVIDIA: `./scripts/start-local-ai.ps1`. If 8080 is occupied, add `-BackendPort 8081`. CPU-only: add `-Cpu`.
- Linux/macOS CPU: `sh scripts/start-local-ai.sh`.
- Linux NVIDIA: `sh scripts/start-local-ai.sh -f ../ai-runtime/compose.nvidia.yaml` after installing NVIDIA Container Toolkit.

Use Docker Compose v2.30+. Windows GPU access requires Docker Desktop WSL2 and a compatible driver. Open http://localhost:5173. Shopping starts as a private guest; registration is optional. Uploaded images invoke the local model; review every result. Explicit example buttons use labelled synthetic fixtures. Model weights download once (about 1.9 GB) and persist in a Docker volume. Prices and demo stores remain synthetic; map tiles may use the network.

See [runtime setup and model lock](https://github.com/ai-hackathon-bp/ai-runtime), [AI contracts](docs/AI_INTEGRATION.md), and [decision](docs/decisions/ADR-0002-local-ai-runtime.md). First startup may take several minutes. Saved items remain manually editable during model outages; new free-text extraction in local-AI mode requires the runtime.

## Start deterministic mock demo / CI

Prerequisites: Docker Engine/Desktop and Docker Compose v2. Ports 5173, 8080 and 3306 must be available.

```bash
git clone https://github.com/ai-hackathon-bp/backend.git
git clone https://github.com/ai-hackathon-bp/frontend.git
git clone https://github.com/ai-hackathon-bp/database.git
cd database
cp .env.example .env
docker compose up --build
```

Open [Shopping Twin](http://localhost:5173). A private guest is created automatically without fabricated purchase history. The optional account demo entry seeds historical examples. The database and private upload directories use persistent Docker volumes.

- Frontend: http://localhost:5173
- Backend readiness: http://localhost:8080/actuator/health
- Swagger UI: http://localhost:8080/swagger-ui/index.html (requires a signed-in session)
- OpenAPI: http://localhost:8080/v3/api-docs (authenticated)

The local defaults in `.env.example` are development placeholders. For deployment, use unique database passwords, HTTPS, `COOKIE_SECURE=true`, and an explicit CORS origin. Production (without the `demo` profile) does not seed synthetic catalog data or permit demo sessions. An empty production catalog requires a curated catalog before importing price rows.

## Demonstrate the learning loop

1. Explore the demo, save onboarding settings, and choose **Scan your shopping list**.
2. Upload `docs/fixtures/shopping-list.png`, or choose **Use demo shopping list**. Review all four intentions.
3. Confirm the products. Cola initially resolves to Coca-Cola Original 1.5 L.
4. Compare the Budapest area. Demo B is **3,690 HUF**, Demo C **3,990 HUF**, Demo A **4,290 HUF**. Savings versus A are **600 HUF**.
5. Demo D has a **1,990 HUF known subtotal** and remains below complete baskets. Demo E explicitly simulates a missing item.
6. Choose B, start shopping and upload `pepsi-1.png`. Confirm the substitution. Add and confirm `pepsi-2.png` and `pepsi-3.png`.
7. Inspect the Digital Twin and its receipt evidence. A new cola list now prefers Pepsi Max. One Pepsi receipt alone does not displace two Coca-Cola observations.
8. Re-uploading the same fixture or confirming the same receipt twice never adds evidence twice.

See [the demo script](docs/DEMO_SCRIPT.md) for a presenter walkthrough. Every demo price, location, stock status and seeded receipt is synthetic. Map tiles come from OpenStreetMap when available; the result list works when tiles fail.

## Local development

Backend requires a **JDK**, not just a JRE, for compilation; Java 21 and Maven 3.9 are recommended. Frontend requires Node 22 and npm.

```bash
docker compose up -d mariadb
cd ../backend
SPRING_PROFILES_ACTIVE=demo COOKIE_SECURE=false mvn spring-boot:run
```

From the `database` directory, in another terminal:

```bash
cd ../frontend
npm ci
npm run dev
```

Vite proxies `/api` to port 8080; the production Nginx container does the same. Uploaded data is outside public assets. A bundled fixture is recognized by its SHA-256 contents, not its filename.

## Tests

Run these commands starting in the `database` directory.

```bash
# Docker must be available for MariaDB Testcontainers
cd ../backend
mvn test
mvn package

cd ../frontend
npm ci
npm test
npm run build
npx playwright install chromium
# Start backend/frontend (or the full Compose stack) first
npm run test:e2e
```

On recent Docker versions, `mvn -Dapi.version=1.44 test` may be needed for Docker client compatibility. Playwright blocks external tiles and checks that the offline list remains usable. Playwright saves screenshots to the sibling `../docs/screenshots/` directory; reference screenshots are bundled here in `docs/screenshots/`; test traces go to the ignored `frontend/test-results/` directory.

From the `database` directory, verify survival across a real process restart against a running Compose stack:

```bash
python3 scripts/verify-persistence.py prepare
docker compose restart backend
python3 scripts/verify-persistence.py verify
```

The script creates a test account, learns Pepsi, then signs in again after restart and verifies persisted evidence. Credentials are generated locally and stored only in a permission-restricted temporary file, removed by the verify step.

## Source configuration and administration

External sources and scheduled refresh are **off by default**. CSV/JSON imports work without network services. `OPEN_FOOD_FACTS_ENABLED`, `OPEN_PRICES_ENABLED`, `OSM_ENABLED` and `PRICE_SYNC_ENABLED` opt into their documented capabilities. `OVERPASS_URL` selects a permitted instance. Configure `SOURCE_CONTACT` before use.

Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (at least 12 characters) before first startup to create an administrator. This never promotes an existing ordinary account. Admins can view ingestion diagnostics, refresh sources and upload validated price files. Registration and demo sessions always create ordinary users.

OFF metadata and Open Prices observations are cached in separate provenance tables; they are not silently merged into the curated catalog or treated as live store prices. The live overlay enables the verified GVH, Auchan, GRoby, Coop, Lidl, Penny and SPAR integrations; restricted aggregator interfaces remain visibly disabled. See [data source research](docs/DATA_SOURCES.md) and [the import example](docs/price-import.example.json).

## Project guide

- [Architecture and database relationships](docs/ARCHITECTURE.md)
- [REST API](docs/API.md)
- [AI interfaces and replacement guide](docs/AI_INTEGRATION.md)
- [Digital Twin algorithm](docs/DIGITAL_TWIN.md)
- [Mocks and limitations](docs/MOCKS_AND_LIMITATIONS.md)
- [Implementation and verification status](docs/IMPLEMENTATION_STATUS.md)

The four Git repositories are cloned side by side. This `database` repository contains the full Compose stack, environment template, documentation, demo fixtures and persistence check. [Backend](https://github.com/ai-hackathon-bp/backend) and [frontend](https://github.com/ai-hackathon-bp/frontend) own their respective code and build workflows. This repository runs the cross-repository Playwright workflow against their `main` branches.

The authoritative schema is [the backend Flyway migration directory](https://github.com/ai-hackathon-bp/backend/tree/main/src/main/resources/db/migration). The backend applies migrations before startup. The old `migrations/V202612040001__baseline.sql` is preserved as a historical bootstrap artifact and is not run by this Compose stack. Do not copy or apply it to the Shopping Twin schema. The original scaffold history and team collaboration records are retained.

Named volumes `baskettwin_database` and `baskettwin_uploads` persist across restarts. `docker compose down` preserves them. Existing databases from the earlier `hackathon` scaffold are separate; this stack does not migrate or overwrite those volumes.

Unified catalog and per-store baskets: [operation/API guide](docs/CANONICAL_BASKETS.md), [architecture decision](docs/decisions/ADR-0004-canonical-store-baskets.md).

Windows V18 deployment and the six-item partial-basket investigation: [list-coverage-04 handoff](docs/handoffs/2026-12-05-list-coverage-04.md). Its local catalog is separate from the Linux deployment; remaining matching defects and physical-price coverage limits are documented explicitly.

The recommend-06 upgrade adds V19 taxonomy repairs and relevant broad-list suggestions. Live startup enables `PLANNING_ESTIMATES_ENABLED=true`: missing shop prices use separately labeled planning estimates derived from existing product prices. Availability and unknown deposits remain explicit; observed source data is preserved. Set the flag false to restore strict listing-evidence estimates. See [the updated guide](docs/CANONICAL_BASKETS.md) and [ADR-0005](docs/decisions/ADR-0005-planning-recommendations.md).


For the investor-oriented intelligence dashboard, verified demo journey and public-tunnel checks, see [showcase notes](docs/SHOWCASE.md).
