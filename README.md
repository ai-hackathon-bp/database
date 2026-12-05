# BasketTwin

**Your shopping list. Your preferences. The best basket near you.**

A Java 21 / Spring Boot modular monolith, React + TypeScript frontend, and MariaDB application for the AI Builders Hackathon. The receipt-to-preference feedback loop is persisted; all five AI providers are deterministic, explicitly labelled placeholders. No paid AI integration or API key is required.

## Start the application

Prerequisites: Docker Engine/Desktop and Docker Compose v2. Ports 5173, 8080 and 3306 must be available.

```bash
git clone https://github.com/ai-hackathon-bp/backend.git
git clone https://github.com/ai-hackathon-bp/frontend.git
git clone https://github.com/ai-hackathon-bp/database.git
cd database
cp .env.example .env
docker compose up --build
```

Open [BasketTwin](http://localhost:5173). Choose **Explore the demo** to create your own isolated demo user with two synthetic Coca-Cola receipts. No shared demo password is needed. The database and private upload directories use persistent Docker volumes.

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

OFF metadata and Open Prices observations are cached in separate provenance tables; they are not silently merged into the curated catalog or treated as live store prices. GVH, retailer and aggregator adapters remain disabled pending verified access. See [data source research](docs/DATA_SOURCES.md) and [the import example](docs/price-import.example.json).

## Project guide

- [Architecture and database relationships](docs/ARCHITECTURE.md)
- [REST API](docs/API.md)
- [AI interfaces and replacement guide](docs/AI_INTEGRATION.md)
- [Digital Twin algorithm](docs/DIGITAL_TWIN.md)
- [Mocks and limitations](docs/MOCKS_AND_LIMITATIONS.md)
- [Implementation and verification status](docs/IMPLEMENTATION_STATUS.md)

The three Git repositories are cloned side by side. This `database` repository contains the full Compose stack, environment template, documentation, demo fixtures and persistence check. [Backend](https://github.com/ai-hackathon-bp/backend) and [frontend](https://github.com/ai-hackathon-bp/frontend) own their respective code and build workflows. This repository runs the cross-repository Playwright workflow against their `main` branches.

The authoritative schema is [the backend Flyway migration directory](https://github.com/ai-hackathon-bp/backend/tree/main/src/main/resources/db/migration). The backend applies migrations before startup. The old `migrations/V202612040001__baseline.sql` is preserved as a historical bootstrap artifact and is not run by this Compose stack. Do not copy or apply it to the BasketTwin schema. The original scaffold history and team collaboration records are retained.

Named volumes `baskettwin_database` and `baskettwin_uploads` persist across restarts. `docker compose down` preserves them. Existing databases from the earlier `hackathon` scaffold are separate; this stack does not migrate or overwrite those volumes.
