# Unified catalog and store baskets

Use the existing four sibling repositories and the normal cloud/live startup scripts. Flyway applies migrations through V19 on backend startup; preserve database and upload volumes. The server-side OpenRouter key remains in ignored `database/.env`, never the frontend.

## Everyday recommendations and planning coverage

V19 recognizes compound hard-cheese names, cold cuts and szaloncukor. A broad request receives a relevant default product; alternatives and matching preferences are optional. Explicit product type/flavor and dietary requirements still apply. The extra intention-specific retrieval evaluates up to 160 name-ranked category rows and contributes at most 96 compatible candidates before the existing basket bounds. Semantic pairs are interleaved by item so the first shopping intention cannot consume every slot.

The live overlay enables `PLANNING_ESTIMATES_ENABLED=true`. When physical/history quotes are missing, eligible prices for the exact canonical product supply a retailer-deduplicated median with a conservative chain adjustment. This is an explicitly marked planning estimate, even when the shop's assortment is unconfirmed. It never writes observed prices or stock. Disable the flag to require the previous strict evidence rules. See [ADR-0005](decisions/ADR-0005-planning-recommendations.md) for the calculation and limitations.

Comparison lines add `planningEstimate`, `assortmentUnconfirmed`, `depositUnconfirmed`, `referenceOfferKeys` and `chainPriceFactor`. Basket summaries add `planningEstimateItems`, `assortmentUnconfirmedItems` and `depositUnconfirmed`. A `~` total remains `ESTIMATED_COMPLETE`, not verified; unconfirmed fees may be added at checkout. `evidenceIds` is reserved for physical observation IDs; retailer price references have their own field. GET remains local. Fresh reliable absence, explicit constraints and private-label ownership still block incompatible suggestions.

Run `node scripts/verify-recommendations.mjs` from frontend against the live stack to check the original six-item list, provenance, default suggestions and desktop/mobile UI. It uses and deletes its own guest, never injects prices, and writes reports to ignored `test-results/recommendations`.

## Maintenance

Back up the current database, then preview:

```sh
python3 scripts/canonicalize-catalog.py --env-file .env
```

Apply the reviewed strict identity groups in a bounded batch:

```sh
python3 scripts/canonicalize-catalog.py --env-file .env --apply --limit 100
python3 scripts/canonicalize-catalog.py --env-file .env --metrics
```

The script uses authenticated administrator endpoints with CSRF protection. No key/password appears in command arguments or output. The same preview/apply controls and catalog metrics are available at `/dev`. Apply retains observations, receipts, purchases, preferences and evidence; duplicate product rows become redirects. Conflicting GTINs, combined “vagy/or” listings and incomplete identity attributes are deferred. Strict attribute edges and compatible, explicitly supplied GTIN edges form a connected identity proof, revalidated while the catalog revision is locked; the proof IDs are recorded in the audit. Retailer SKU numbers are never assumed to be GTINs. Repeat bounded apply calls until `candidateDuplicates` and `mergedThisRun` are zero. Source traversal/coverage remains resumable and bounded; daily refresh continues at 06:15 Europe/Budapest while the backend runs.

## API additions

- `POST /api/v1/admin/catalog/canonicalize?dryRun=true&limit=100`: read-only preview by default; `dryRun=false` applies up to 1000 merges.
- `GET /api/v1/admin/catalog/metrics`: canonical products, physical/scoped offers, merged duplicates, multi-source and multi-retailer products. `multiRetailerProducts` includes scoped retailer catalog evidence; `multiRetailerPhysicalProducts` counts only products with current physical offers in multiple chains.
- `POST /api/v1/admin/catalog/presence`: explicit source evidence. Body: `source`, `externalId`, `productId`, exactly one of `storeId`/`chainId`, `availability`, `observedAt`, `validUntil`, `sourceUrl`, `reliable`, optional `listingId`, `priceApplies`, `deposit`. Applying a price requires a reliable unconditional RETAIL_CHAIN listing and known deposit. Online/regional prices cannot be promoted.
- `PUT /api/v1/shopping-lists/{list}/items/{item}/substitution`: `{ "allowed": true }` or false.
- `POST /api/v1/comparisons/{comparison}/store-choice`: `{ "storeId": 123, "itemId": 456, "productId": 789, "action": "ACCEPT" }` or `REJECT`. Only an offered compatible alternative at that store is accepted.
- `POST /api/v1/comparisons/{comparison}/refresh`: bounded retailer/semantic refresh. GET remains local and rechecks price freshness.
- Existing comparison routes return per-store selected `product`, `preferredProduct`, `matchType`, `compatibilityScore`, `storeAlternatives`, `priceStatus`, `priceLow`, `priceHigh`, `estimateMethod`, `evidenceIds`, `listingEvidenceId`, `priceConfidence` and source timestamps. `CURRENT` means verified; `ESTIMATED` is explicit. `ESTIMATED_COMPLETE` is a complete but uncertain basket, never an incomplete subtotal.
- Basket summaries add `exactMatches`, `substituteMatches`, `estimatedPriceItems`, `verifiedPriceItems`, `missingItems`, `verifiedSubtotal`, `estimatedSubtotal`, `projectedTotal`, ranges, compatibility/reliability and ranking mode. Legacy total/subtotal fields remain available. Legacy `/recalculate` explicitly replaces the global preferred product; new UI uses `/store-choice` instead.

## Configuration

`ESTIMATE_HISTORY_DAYS=30`, `ESTIMATE_MIN_EVIDENCE=2`, and `ESTIMATE_SAME_STORE_MIN_EVIDENCE=1` control history estimates. Store-listing evidence must be no more than 30 days old and have unexpired validity. Existing `PRICE_STALE_THRESHOLD_HOURS`/`SOURCE_STALE_HOURS` govern verified prices. `BASKET_WEIGHT_PREFERENCE`, `BASKET_WEIGHT_COST`, `BASKET_WEIGHT_DISTANCE`, `BASKET_WEIGHT_RELIABILITY` default to .40/.35/.15/.10. All amounts/ranges are HUF; source evidence and product quantities are computed deterministically, not generated by AI.

## Validation and operational boundaries

Backend fixtures cover the requested A–E milk/frankfurter baskets (1198, 1048, 948, ~1098, partial299), strict identities, source SKU changes, audited non-destructive merges, history/rejection preservation, estimates without listing evidence, stock conflicts, per-store rejection, bounded semantic calls/cache and contextual receipt learning. Frontend tests cover estimated complete baskets and actual-vs-preferred products. These prices exist only in test fixtures, never production logic.

Catalog matching intentionally defers uncertain identities; an incomplete feed or unknown attribute does not justify merging. Nearby search is bounded (120 global candidates/category, supplemented by up to 120/category/store, up to 256 shortlisted/intent); unresolved ambiguous semantic candidates remain excluded if the 48-pair refresh budget is reached. Public stock is usually unknown. Actual available coverage depends on source listings, current quotes, reliable metadata and source accessibility. Online data is useful as a starting price but cannot manufacture a physical-store offer.

## Live validation

From `frontend`, run `node scripts/verify-unified-baskets.mjs` against the cloud/live deployment (`BASE_URL` defaults to localhost:5173). It creates a disposable owner, saves real milk and dietary-labeled frankfurter preferences, resolves `tej`/`virsli` through DeepSeek, compares real nearby stores, checks price/listing provenance and session preferred-vs-selected products, inspects desktop/mobile layouts, and deletes the owner afterward. Reports/screenshots stay in ignored `database/.tools/unified-baskets`. No synthetic prices are inserted by this script.

Production backup and merge audit results are retained outside Git. The [release handoff](handoffs/2026-12-05-unified-baskets-01.md) records measured maintenance, cloud inference, test and source coverage results. The 81,418 pre-migration real product records include inactive historical catalog rows; 66,507 were active. Physical-store offer counts are deliberately separate from online/chain listing counts.


## Developer preview over a public proxy

The developer page submits `POST /api/v1/admin/catalog/canonicalize/jobs?dryRun=true&limit=100` and receives HTTP 202 immediately. It polls `GET /api/v1/admin/catalog/canonicalize/jobs/latest` for RUNNING, COMPLETE or FAILED; a completed job contains the existing canonicalization result. Apply uses the same endpoint with `dryRun=false`. Administrator authorization and POST CSRF remain mandatory; limits are 1–1000 and concurrent submissions return 409.

One job runs per backend process; polling does not rescan the catalog. Latest status survives browser reloads but is cleared by a backend restart (GET returns 204 when absent). Run a fresh preview after restart. Merge transactions and their database audit remain durable. The synchronous `/catalog/canonicalize` endpoint stays available for the existing CLI. This deployment uses one backend instance.

Read-only browser verification from frontend: `BASE_URL=http://localhost:5173 BASKETTWIN_ENV_FILE=../database/.env node scripts/verify-catalog-maintenance.mjs`. It checks prompt acceptance, actual completion and page-reload recovery without applying merges or refreshing sources.
