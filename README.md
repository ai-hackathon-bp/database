# BasketTwin database

The existing empty database repository is preserved. The authoritative schema is Flyway-managed SQL in `../backend/src/main/resources/db/migration/`:

- V1: normalized users, catalog, stores, immutable observations, current offers, shopping, receipts, purchases, preferences, files, source status and indexes.
- V2: source registry with honest enabled/disabled/provenance metadata.
- V3: isolated external price observations and additional history indexes.

Do not apply separate hand-maintained schema copies. `docker compose up --build` starts MariaDB 11.4 with utf8mb4; the backend runs migrations before startup. The `demo` profile seeds deterministic synthetic data only when the catalog is empty. Source cache tables preserve licensing boundaries.

The named Docker volume `baskettwin_database` persists data across container restarts. `docker compose down` preserves volumes; adding `--volumes` destroys local data and should only be used intentionally.
