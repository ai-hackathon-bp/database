# Mocks and limitations

## Explicitly mocked or synthetic

- All five AI providers: shopping-list extraction, receipt extraction, product matching, preference inference and shopping recommendation wording.
- No arbitrary image is interpreted. Unknown images produce empty manual drafts with warnings.
- 108 demo products, 12 demo stores, all demo prices, one conditional-price example, and the missing-stock scenario.
- Two initial Coca-Cola receipts per new isolated demo user; three bundled Pepsi receipt fixtures.
- Fixture hashes select deterministic responses; this is not OCR.

## Working application behavior

Authenticated owner-scoped data, private files, list correction, product candidates, BigDecimal package calculations, deposits, complete/partial/red coverage, map/list selection, alternative recalculation, sessions and checklist, receipt review/reconciliation, deduplication, transactional purchase events, explainable structured preferences, preference reset/rejection, receipt/account deletion and the next personalized list all use application logic and MariaDB. Reloads and backend restarts do not discard learning.

## Boundaries

- No verified live Hungarian retail price feed. GVH, retailer, Cashmap and aggregator integrations stay disabled; CSV/JSON import is the working alternative.
- OFF metadata and Open Prices observations are isolated, cached provenance, not automatically merged current offers. Human mapping and licensing review are needed before promoting external records into a mixed catalog.
- No guaranteed stock, driving/walking route or multistore optimization. Distances are Haversine straight lines.
- No loyalty membership profile; all conditional offers are conservatively excluded. Explicit product choices affect all stores in a comparison so quantities/products remain comparable.
- English interface; saved language preference and a text resource module prepare translation. Hungarian list content and grocery aliases are supported. Full Hungarian UI translation is outstanding.
- JPG, PNG and WebP uploads only; no PDF/OCR engine. Signature and MIME checks do not replace malware scanning or full image transcoding for a public production service.
- Product inference is heuristic, catalog-bound, and not probabilistically calibrated. Separate learned brand/package controls, price-sensitivity inference, predicted frequency and store ranking are deferred.
- Reconciliation allows manually confirmed equivalent-category choices; it does not automatically prove nutritional/formulation equivalence. Human confirmation is essential.
- Demo sessions are isolated users, not shared credentials. Their session cookie does not survive a backend restart; ordinary registered users can sign in again and retain all data. Demo user records still persist in MariaDB.
- Upload/image retention defaults to 30 days; account deletion removes uploads. A process crash between file write and DB persistence can leave an orphan file; a future orphan sweeper would harden production storage.
- Source synchronization uses one-replica locks and configurable default/per-source freshness thresholds. Rate limiting is process-local. External cache pages are bounded, not comprehensive imports.
- Pagination is fixed-size, page-based; frontend history shows the latest 50 rows and does not yet provide a paging UI.
- Java REST read projections are maps; typed write DTOs, typed AI contracts and documented frontend types are provided. Full generated OpenAPI response types are deferred.
- No password-reset/email verification or persistent web push; the demo and in-app reminders do not need third-party identity or delivery services.
- No real AI-native judging claim is made. Replace providers only after privacy/consent and integration-specific tests are designed.
