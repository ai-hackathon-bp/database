# Architecture

Shopping Twin is a modular monolith. Business calculations, ownership checks and durable learning live on the backend. The browser never supplies an authorization user ID and never computes authoritative prices.

```mermaid
flowchart LR
  Browser[React · Router · Query · Hook Form] --> Proxy[Vite / Nginx]
  Proxy --> API[Spring MVC + Security sessions + CSRF]
  API --> Shopping[Shopping and comparison services]
  API --> Receipts[Receipt review and confirmation]
  API --> Twin[Digital Twin service]
  Shopping --> Calc[BigDecimal basket calculator]
  Shopping --> AI[Typed providers · OpenRouter DeepSeek / optional Ollama / explicit mock]
  Receipts --> AI
  Receipts --> Twin
  Twin --> AI
  Shopping --> DB[(MariaDB)]
  Receipts --> DB
  Twin --> DB
  Receipts --> Uploads[Private upload volume]
  Sync[Source registry + Budapest schedules] --> DB
  Sync --> Sources[Opt-in public source adapters]
  Browser --> Tiles[Configurable OSM-compatible tiles]
```

The current V15 price eligibility, versioned semantic worker, matching cache, profile API and bounded crawl contract is documented in [SHOPPING_TWIN.md](SHOPPING_TWIN.md). Model calls for semantic learning occur after receipt commit; validated results are saved only if the owner Twin version still matches.

## Modules

| Module | Responsibility |
| --- | --- |
| `security`, `user` | BCrypt accounts, rotated HTTP sessions, CSRF, user settings, location and deletion |
| `shopping` | Owned list CRUD, review, product candidates, comparison IDs, selections and session snapshots |
| `pricing` | Package rounding, compatible dimensions, eligibility, stale observations, deposit-inclusive totals |
| `receipt` | Extraction drafts, editable lines/matches, file-hash deduplication, transactional confirmation |
| `digitaltwin` | Structured inferred/explicit preferences, evidence, resets, rejections and durable ranking |
| `product`, `store` | Curated product metadata, barcode/aliases, catalog search and Haversine nearby stores |
| `ai` | Five independently replaceable contracts and typed record schemas |
| `ingestion` | Source registry, isolated caches, row-level imports, scheduling, retries and audit records |
| `storage` | MIME signatures, private generated filenames, authorized reads and retention |
| `notification`, `common` | Persistent receipt reminders, safe API errors, correlation IDs |

Spring Data JPA manages identity entities. Parameterized Spring JDBC projections and explicit transactions handle the relational shopping and learning model. This keeps joins and ownership predicates visible and avoids ORM serialization/N+1 surprises. No JPA entity crosses REST. The current REST read models use camel-cased projection maps; write models and AI boundaries use validated typed records. Introducing typed read DTOs throughout is a useful follow-up.

## Relationships

```mermaid
erDiagram
  users ||--|| user_settings : owns
  users ||--o{ user_locations : owns
  users ||--o{ shopping_lists : owns
  shopping_lists ||--o{ shopping_list_items : contains
  shopping_list_items ||--o{ shopping_item_candidates : resolves
  products ||--o{ product_identifiers : identifies
  products ||--o{ product_aliases : names
  brands ||--o{ products : brands
  product_categories ||--o{ products : classifies
  retail_chains ||--o{ stores : groups
  products ||--o{ price_observations : priced
  stores ||--o{ price_observations : scopes
  data_sources ||--o{ price_observations : supplies
  price_observations ||--o| current_offers : current
  shopping_lists ||--o{ shopping_comparisons : compares
  shopping_lists ||--o{ shopping_sessions : starts
  shopping_sessions ||--o{ shopping_session_items : snapshots
  users ||--o{ receipts : owns
  receipts ||--o{ receipt_items : contains
  receipt_items ||--o| receipt_item_matches : reconciles
  receipt_items ||--o| purchase_events : confirms
  users ||--|| digital_twins : owns
  users ||--o{ twin_preferences : learns
  twin_preferences ||--o{ preference_evidence : cites
  purchase_events ||--o{ preference_evidence : supports
```

All schema changes are versioned Flyway SQL. Monetary fields are DECIMAL, identifiers are strings, text uses utf8mb4, and foreign keys protect ownership relationships. Relevant lookups have indexes. Observations are append-only; current-offer pointers can advance on import. Receipt and shopping-list edits use a version predicate and return HTTP 409 on conflict.

## Confirmation sequence

```mermaid
sequenceDiagram
  actor Shopper
  participant UI as React
  participant API as ReceiptService
  participant DB as MariaDB
  participant Twin as TwinService
  Shopper->>UI: Correct products and reconciliation; confirm
  UI->>API: PATCH review, then POST confirm with CSRF
  API->>DB: Lock user and owned receipt in transaction
  alt Already confirmed
    API-->>UI: Return existing receipt, no new events
  else New confirmation
    API->>DB: Validate totals and matches
    API->>DB: Insert unique purchase events
    API->>DB: Mark receipt and matches confirmed
    API->>Twin: Rebuild observed rankings from confirmed evidence
    Twin->>DB: Preferences, evidence, intent aliases, version
    API->>DB: Commit
    API-->>UI: Confirmed receipt
  end
  Shopper->>UI: Create next list
  UI->>API: Resolve products
  API->>DB: Read explicit constraints and persistent preferences
  API-->>UI: Preferred product, alternatives and actual evidence
```

## Pricing semantics

A complete basket requires one compatible product and a current, eligible price per intention. The same resolved products are compared across stores. Missing/stale prices produce a null complete total and a labelled known subtotal. Reliable fresh missing-stock evidence produces red; absence of a catalog price never does. Green means complete pricing, not shelf stock verification.

Package count is `ceil(requested base quantity / base quantity per package)`. PIECE counts physical units; for products packaged in pieces (eggs), package amount participates; for bottles and loaves, one package is one piece unless multipacked. Mass and volume never convert to each other. Deposits are separate line amounts included in the payable total. Unknown membership, coupons and multibuy conditions exclude the offer.

A comparison is a persisted reference to a list and geographic query; fetching it recalculates current eligible prices. Session items are snapshots and do not change when the original list is edited.

## Operational boundaries

One application replica is the intended deployment. In-process per-source locks prevent concurrent syncs; multiple replicas would require a DB lease. External network calls are opt-in; the live overlay enables a resumable catalog run at startup and daily at 06:15 Budapest. ECS structured logs carry correlation IDs; user receipt images and precise locations are not logged. Retention runs at 04:30 Budapest time. Public health reveals status only; detailed source diagnostics require admin authorization.

## Local AI deployment
Fourth sibling repository ai-runtime pins Ollama and Qwen3-VL. Its private service receives owner-authorized image bytes through the Java provider, with JSON schemas and server validation. Model initialization and warmup complete before backend startup. Current-item explicit choices, hard constraints, evidence storage and financial calculations remain deterministic; the local model interprets typed/image intentions and uses owner-scoped evidence to personalize catalog matches. See AI_INTEGRATION.md and decisions/ADR-0002-local-ai-runtime.md. V6 records list extraction provenance; V4/V5 introduce guest recovery, search preferences and session estimates.

## Live public retail data

V7 adds variable-weight product semantics, scoped retailer listings, discovered leaflet links and durable refresh jobs. GVH imports the complete public national catalog/store mappings and selected-basket exact shop quotes through the existing observation/current-offer model. Webshop/leaflet listings are stored separately and excluded from physical arithmetic. A coordinator runs independent source workers; durable frontiers retain page progress and report partial status until reported totals and distinct identities reconcile. Admin/CSRF protection gates the developer API. See LIVE_DATA.md.


V8–V14 add unknown-package semantics, durable catalog frontiers and per-stream identity coverage, persisted match provenance, selected-product quote caching and ordered per-shop snapshot watermarks. V11 extends Coop sitemap discovery; V12–V14 quarantine provisional Auchan identities, import public SKUs in a distinct `sku:` namespace, and resume legacy completed crawls without deleting user references. Applied migrations are immutable. See LIVE_DATA.md and AI_INTEGRATION.md for completion rules, the anonymous Auchan API flow and local-AI context/transaction boundaries.
