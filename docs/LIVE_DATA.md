# Live retail data and developer tools

Verified against public source responses on 2026-12-05. These integrations import observations, not live shelf inventory. No receipt/customer data is sent to retailers. Model inference uses the configured backend AI provider.

## Start and daily operation

Clone backend, frontend, database and ai-runtime side by side. From database:

```sh
cp .env.example .env
# Set a unique ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env.
# Set SOURCE_CONTACT to your project/contact URL.
sh scripts/start-live-data.sh
```

This enables real catalog/store selection, source refresh, and the administrator workbench at http://localhost:5173/dev. Sign in with the configured administrator at `/account`. Existing ordinary accounts are never promoted by startup. The `.env` file is ignored; keep it private.

The live startup scripts now enable the **DeepSeek cloud AI through OpenRouter by default** for both typed lists and images. Set `OPENROUTER_API_KEY` privately in `.env`; no model is downloaded. See [cloud AI](CLOUD_AI.md).

```sh
# NVIDIA, where supported:
sh scripts/start-live-data.sh --local -f ../ai-runtime/compose.nvidia.yaml
# Deterministic test mode only:
sh scripts/start-live-data.sh --mock
```

Windows: `./scripts/start-live-data.ps1` (add `-Nvidia` where supported, or `-Mock` for tests). `-LocalAi` explicitly selects the legacy local runtime.

The backend automatically runs the enabled live sources at **06:15 Europe/Budapest every day**, including daylight-saving changes. `LIVE_SYNC_ON_STARTUP=true` also refreshes after starting the application, covering days the computer was off. The backend must be running; this is an application scheduler, not a cloud service. One parent refresh job runs at a time; seven sources run independently in parallel, each with a separate durable frontier and result. A failed source does not prevent the others from running. Interrupted parent jobs are marked explicitly after restart; incomplete source crawls resume their pending/failed pages. Startup skips a source already complete on the current Budapest date; daily or manual refresh starts a new generation. Last known observations survive failures and expire according to their validity.

## Manual and cron-compatible scripts

```sh
python3 scripts/refresh-live-data.py --env-file .env --source gvh --sample --wait
python3 scripts/refresh-live-data.py --env-file .env --source all --wait
python3 scripts/refresh-live-data.py --env-file .env --status
```

The client logs in using administrator session authentication and CSRF, starts a durable backend job, and optionally waits for it. It returns 0 only for successful completion, 2 for a partial/failed refresh, and 1 for client/API failures. A client timeout leaves the server job running. HTTPS is required except for localhost. Credentials are read from an ignored env file or ADMIN_EMAIL/ADMIN_PASSWORD environment variables and are never printed.

For an external scheduler, set `LIVE_SYNC_CRON=-` to disable the built-in cron, then invoke the same script daily using your system's timer/Task Scheduler. Do not configure both schedulers. The built-in schedule is the default and needs no host cron installation.

## Scope and request budgets

| Variable | Default | Meaning |
| --- | --- | --- |
| LIVE_SOURCES_ENABLED | true in live overlay | Master live refresh switch |
| LIVE_CATALOG | true in live overlay | Exclude synthetic products and shops from new searches |
| DEV_TOOLS_ENABLED | true in live overlay | Administrator developer API/page |
| LIVE_SOURCE_IDS | gvh,lidl,penny,auchan,coop-online,groby,spar | Enabled live adapters |
| LIVE_SYNC_CRON | `0 15 6 * * *` | Spring cron, Europe/Budapest |
| LIVE_SYNC_ON_STARTUP | true | Refresh on startup |
| LIVE_MAX_PRODUCTS | 400 | Legacy/sample diagnostics only; never limits a full catalog |
| LIVE_MAX_STORES | 60 | Sample/legacy nearby-shop diagnostics; all national shops are catalogued |
| LIVE_MAX_PAGES | 12 | Sample/legacy diagnostics only; never limits a full catalog |
| LIVE_CRAWL_MAX_PAGES | 150 | Maximum pages per full execution |
| LIVE_MAX_REQUESTS | 200 | All HTTP requests, including seeds, redirects and retries |
| LIVE_MAX_RUNTIME_SECONDS | 600 | Deadline including cooldown and network waits |
| LIVE_MAX_DEPTH / LIVE_MAX_NO_PROGRESS | 3 / 3 | Discovery depth and consecutive no-progress guard |
| LIVE_LATITUDE / LIVE_LONGITUDE | 47.4979 / 19.0402 | Budapest center for GVH price coverage |
| LIVE_RADIUS_KM | 5 | Regional price coverage radius, max 20 km |

### Exhaustive collection and evidence of completion

Full refresh uses a durable frontier across **bounded executions**, each limited to 150 pages, 200 requests, 600 seconds, discovery depth 3 and 3 consecutive no-progress pages by default. A partial run stays incomplete and resumes on a later manual/daily run. See [the execution contract](SHOPPING_TWIN.md). GVH collects every leaf category with `offset` pagination and all national shops. GRoby uses every page of its public GraphQL catalog. Auchan uses the storefront's ordinary anonymous guest grant (no customer account or cookies), every public catalog API page, and product sitemap pages not covered by the API. Coop reads every sitemap URL and all category JSON pages; category results cover the corresponding product pages to avoid redundant fetching. Lidl and Penny traverse their published product sitemaps. SPAR's direct integration remains **document discovery only**.

The database stores each crawl generation, discovered URLs, page state, attempts, expected totals, source identities and errors. Fetches happen outside database transactions; products, newly discovered pages and successful page completion commit together. Restart retries interrupted/failed pages without throwing away completed work. No unseen products are deleted during partial runs.

`COMPLETE` requires a drained frontier and no failed/pending pages. GVH and Coop reconcile **distinct IDs per category** against reported totals; GRoby and Auchan reconcile pagination counts and distinct catalog IDs. Repeated pages, empty early pages, changed schemas and GraphQL errors prevent completion. A changing source total resets the affected pagination stream and its seen-ID set for a consistent retry. Product HTTP 404/410 pages are counted separately as unavailable. Discovery counts can grow during a run. Completing the public feed does not assert access to unpublished inventory, restricted endpoints or every physical shelf.

The `/dev` coverage table shows per-source status, products, discovered/completed/failed/unavailable pages. A whole frontier can require multiple bounded runs; subsequent generations revisit public pages, at one request per second per host, with source cooldowns and bounded retries. Request/response deadlines and 8 MB page / 32 MB sitemap limits prevent unbounded memory or hangs. A page exceeding a safety bound fails visibly; it is never counted complete. The authenticated refresh client defaults to a 24-hour wait budget; a client timeout does not cancel the backend.

## Verified source matrix

| Source | Implemented interface | Use |
| --- | --- | --- |
| [GVH Árfigyelő](https://arfigyelo.gvh.hu/) | Public `/api/shops`, `/api/chain-stores`, `/api/categories`, paginated `/api/products-by-category/{id}`, `/api/product/{id}/shop/{ids}` | Real shops, packages, catalog and exact shop quotes. Includes the retailers present in the official feed (e.g. Aldi, Auchan, Lidl, Penny, Spar, Tesco and drugstores). No authentication was required in verification. |
| [Lidl](https://www.lidl.hu/) | Nested compressed product sitemaps, public structured promotional cards (`data-grid-data`) | Regional offers and Lidl Plus prices retained separately, with published validity and region labels. |
| [Penny](https://www.penny.hu/) | Product sitemap and every product’s public Nuxt state | Promotional and PENNY-card offers. Prices in the source's minor units are converted to HUF. |
| [Auchan Online](https://auchan.hu/shop/friss-elelmiszer/tejtermek-tojas-sajt/tejek-tejitalok-novenyi-italok/tartos-uht-tej.c-6541) | Anonymous public `/api/v2/products` with reported totals, product sitemap and JSON-LD fallback | Online offers only. Auchan's physical shop prices come from GVH separately. |
| [Coop Online](https://www.cooponline.hu/Tej) | All sitemap URLs, public same-path `action=cat_art_list` category JSON pagination and product JSON-LD | Online offers, not prices at arbitrary physical Coop stores. |
| [GRoby](https://www.groby.hu/) | Anonymous read-only GraphQL `products(page, first)` with `paginatorInfo` totals | Online regular/promotional offers. No customer session or JavaScript execution is needed. |
| [SPAR](https://www.spar.hu/) | Public leaflet link discovery | Official offer/leaflet landing links available for human review; no prices inferred from ambiguous leaflet layouts. Direct listing pages can reject automated requests, so discovery uses the public homepage. SPAR physical quotes come from GVH. |
| [Cashmap](https://cashmap.hu/b2b) | B2B service advertises CSV/API supply | Catalogue searches redirected to registration. No public anonymous feed was verified. Existing authorized CSV/JSON import is usable; provider API access is still needed. |
| [Kifli](https://www.kifli.hu/), [Tesco Online](https://bevasarlas.tesco.hu/) | Product/catalogue requests returned 403 | Not bypassed. Sources remain visibly disabled; Tesco physical quotes are available through GVH. |
| [Aldi](https://www.aldi.hu/) | Homepage returned 403 | Use official GVH quotes for physical Aldi stores. |
| [Open Food Facts](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/), [Open Prices](https://prices.openfoodfacts.org/api/docs), OpenStreetMap | Existing opt-in adapters | Metadata, community observations and store discovery remain independently available. Their provenance/license caches are not silently mixed into GVH data. |

Cashmap and the blocked retailers are not described as working scrapers. Remaining aggregator adapters stay disabled unless their access and data meaning are verified. No paid subscription or provider contract was purchased. Retailer HTML/state is an observed public interface, not a stability-guaranteed partner API; daily runs may report parser changes.

## Data correctness

- National catalog collection is independent of exact-shop price requests. Creating/recalculating a basket refreshes only selected GVH products at nearby shops, with a 15-minute query cache and a 20-second whole-request budget. Read-only comparison views never perform retailer network calls. Failures retain usable observations and report a warning; unknown quotes remain unknown.
- Exact GVH product/shop responses feed physical basket comparisons. Chain minimum prices are never copied to every store. Missing and stale prices remain unknown, not zero.
- Product IDs are source mapped (Auchan public SKUs are distinct from internal API IDs); synthetic catalog rows are preserved separately. Existing user receipts and histories are not deleted. GVH lacks an explicit brand field, so the catalog marks it unknown; literal name matches can satisfy a user brand hint while known conflicting brands remain excluded.
- Missing package metadata stays explicitly unknown (`packageKnown=false`) and cannot be used in basket arithmetic. Products remain searchable.
- Packaged goods round up by package. Goods whose sale unit is weight/volume use proportional pricing; piece requests for weighed goods require an explicit weight. Deposits remain separate amounts included in payable totals.
- Loyalty quotes are preserved for inspection and excluded from unconditional baskets. Stock remains unknown even when a price is present.
- GVH daily quotes expire at the next Budapest midnight. Repeated snapshots deduplicate identical daily quote content, while a return to an earlier price correctly restores its current pointer. A complete new snapshot removes current pointers for withdrawn prices/promotions; historical observations remain intact. Per-shop snapshot timestamps, including empty snapshots, prevent delayed responses from replacing or withdrawing newer results.
- Retailer web/leaflet listings have distinct ONLINE_STORE or PROMOTION_REGION scope and never enter physical-store arithmetic. Published dates are preserved; undated online offers get a 24-hour observation window. Every sample links to its source and exposes observation/validity times and conditions.
- The developer page retains expired listings for inspection and labels them expired. It does not treat them as currently available bargains.

## Verification

Backend fixtures contain small public source responses captured on 2026-12-05; they are parser regression data only, never seeded as current prices. Run `./mvnw -Dapi.version=1.44 verify` with Docker available. Frontend: `npm test` and `npm run build`.

With the live stack and at least one successful GVH refresh:

```sh
cd ../frontend
node scripts/verify-live-data.mjs
```

This verifies administrator isolation, image paste transport on both upload screens, real catalog-only search, real store-only comparison, and source-backed complete basket arithmetic. It creates and deletes an isolated guest; it does not claim OCR accuracy. Run `AI_PROVIDER=openrouter node scripts/verify-personalized-ai.mjs` for real inference on `tej, 2L kóla, fél kg kenyér` with three disposable user contexts (Mizo/Pepsi Zero/sliced bread, Coca-Cola, and no preferences). This verifies quantities, real product IDs, user-specific defaults and explicitly labeled guesses. `verify-local-ai.mjs` remains the image inference test. Screenshots go to ignored `test-results/live-data/`.
