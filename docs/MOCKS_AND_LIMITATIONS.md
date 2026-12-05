# Mocks and limitations

## Explicitly mocked or synthetic

- AI_PROVIDER=mock selects deterministic test providers. AI_PROVIDER=openrouter is the default live DeepSeek cloud mode for text/vision extraction and personalized matching. AI_PROVIDER=ollama retains optional local inference; evidence ranking and basket recommendations are named deterministic rules.
- In mock mode, arbitrary images produce manual drafts. In local-AI mode, uploaded pixels are interpreted and always require review.
- The explicit demo catalog has 108 synthetic products and 12 synthetic stores. LIVE_CATALOG=true excludes synthetic products/stores from new searches while preserving existing histories. Real price collection and mock/local image inference are independently configured.
- Optional account demo users receive two seeded Coca-Cola receipts. Automatic guests have no fabricated history. Three bundled Pepsi fixtures remain explicit examples.
- Explicit fixture buttons produce synthetic data. Uploaded fixture images also use actual inference in Ollama mode.

## Working application behavior

Authenticated owner-scoped data, private files, list correction, product candidates, BigDecimal package calculations, deposits, complete/partial/red coverage, map/list selection, alternative recalculation, sessions and checklist, receipt review/reconciliation, deduplication, transactional purchase events, explainable structured preferences, preference reset/rejection, receipt/account deletion and the next personalized list all use application logic and MariaDB. Reloads and backend restarts do not discard learning.

## Boundaries

- The live overlay enables verified GVH exact-shop observations, official Lidl/Penny promotions, Auchan/Coop/GRoby online listings and SPAR leaflet links. Full public catalogs use uncapped pagination/sitemap traversal with durable progress and verified completion; physical quotes are fetched for selected products/shops. Cashmap and blocked direct retailer feeds remain disabled; authorized CSV/JSON import is available. See LIVE_DATA.md.
- OFF metadata and Open Prices observations are isolated, cached provenance, not automatically merged current offers. Human mapping and licensing review are needed before promoting external records into a mixed catalog.
- No guaranteed stock, driving/walking route or multistore optimization. Distances are Haversine straight lines.
- No loyalty membership profile; all conditional offers are conservatively excluded. Explicit product choices affect all stores in a comparison so quantities/products remain comparable.
- English interface; saved language preference and a text resource module prepare translation. Hungarian list content and grocery aliases are supported. Full Hungarian UI translation is outstanding.
- JPG, PNG and WebP uploads only; no PDF input. Local vision uses bounded ImageIO decoding and re-encoding. Signature and MIME checks do not replace malware scanning or full image transcoding for a public production service.
- Product inference is heuristic, catalog-bound, and not probabilistically calibrated. Separate learned brand/package controls, price-sensitivity inference, predicted frequency and store ranking are deferred.
- Reconciliation allows manually confirmed equivalent-category choices; it does not automatically prove nutritional/formulation equivalence. Human confirmation is essential.
- Guests recover via an HttpOnly token whose hash is stored in MariaDB (180 days); clearing cookies loses anonymous access. Optional registration preserves the same user and data. Account-demo users can register to retain access.
- Upload/image retention defaults to 30 days; account deletion removes uploads. A process crash between file write and DB persistence can leave an orphan file; a future orphan sweeper would harden production storage.
- Source synchronization uses one-replica locks and configurable default/per-source freshness thresholds. Rate limiting is process-local. Optional OFF/Open Prices metadata caches remain bounded; the live retailer/GVH catalog collectors traverse their complete public feeds.
- Pagination is fixed-size, page-based; frontend history shows the latest 50 rows and does not yet provide a paging UI.
- Java REST read projections are maps; typed write DTOs, typed AI contracts and documented frontend types are provided. Full generated OpenAPI response types are deferred.
- No password-reset/email verification or persistent web push; the demo and in-app reminders do not need third-party identity or delivery services.
- Actual local Ollama integration has separate validation documented in AI_INTEGRATION.md; the personalized-AI smoke checks actual inference on Hungarian text, isolated user defaults and no-history guesses. Model quality still requires human review.
