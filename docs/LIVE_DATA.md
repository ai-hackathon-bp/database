# Live retail data and developer tools

Verified against public source responses on 2026-12-05. These integrations import observations, not live shelf inventory. No receipt/customer data is sent to retailers. Model inference remains owned by the existing local AI integration.

## Start and daily operation

Clone backend, frontend, database and ai-runtime side by side. From database:

```sh
cp .env.example .env
# Set a unique ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env.
# Set SOURCE_CONTACT to your project/contact URL.
sh scripts/start-live-data.sh
```

This enables real catalog/store selection, source refresh, and the administrator workbench at http://localhost:5173/dev. Sign in with the configured administrator at `/account`. Existing ordinary accounts are never promoted by startup. The `.env` file is ignored; keep it private.

To retain real local image inference, combine the existing AI overlay:

```sh
sh scripts/start-live-data.sh -f compose.ai.yaml
# NVIDIA, where supported:
sh scripts/start-live-data.sh -f compose.ai.yaml -f ../ai-runtime/compose.nvidia.yaml
```

Windows: `./scripts/start-live-data.ps1 -LocalAi` (add `-Nvidia` where supported). Omitting the AI overlay preserves the base stack's configured AI_PROVIDER; the UI labels mock versus local inference separately from real price data.

The backend automatically runs the enabled live sources at **06:15 Europe/Budapest every day**, including daylight-saving changes. `LIVE_SYNC_ON_STARTUP=true` also refreshes after starting the application, covering days the computer was off. The backend must be running; this is an application scheduler, not a cloud service. One refresh job runs at a time; each source gets an independent result. A failed source does not prevent the others from running. Interrupted jobs are marked explicitly after restart. Last known observations survive failures and expire according to their validity.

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
| LIVE_MAX_PRODUCTS | 400 | GVH products; retailer offer-record budget per source |
| LIVE_MAX_STORES | 60 | Nearby GVH shops priced and persisted per run |
| LIVE_MAX_PAGES | 12 | Category pages for GVH; fetched pages per retailer |
| LIVE_LATITUDE / LIVE_LONGITUDE | 47.4979 / 19.0402 | Budapest center for GVH price coverage |
| LIVE_RADIUS_KM | 5 | Regional price coverage radius, max 20 km |

GVH's public shop list is downloaded to select nearby stores; only the selected bounded set is persisted. Products prioritize milk, eggs and bread, then other categories. This is a bounded regional collection, not a claim of national catalog completeness. Increase limits deliberately for broader coverage; maximums are 10,000 products, 300 stores and 100 pages. The developer page shows the exact installed settings and actual imported records. Retailer crawls follow discovered product links on the same approved host. In the verified run Auchan and Coop exposed one parseable seed product each; their dynamic category pages did not expose additional parseable links. GRoby and GVH provide the broader current product coverage. One request/second minimum, bounded response size, connect/header/body deadlines, robots checks, and retained 429/5xx cooldowns constrain network use. Access-denied pages and schema changes produce explicit failures; the collector does not log in, solve challenges or rotate identities.

## Verified source matrix

| Source | Implemented interface | Use |
| --- | --- | --- |
| [GVH Árfigyelő](https://arfigyelo.gvh.hu/) | Public `/api/shops`, `/api/chain-stores`, `/api/categories`, paginated `/api/products-by-category/{id}`, `/api/product/{id}/shop/{ids}` | Real shops, packages, catalog and exact shop quotes. Includes the retailers present in the official feed (e.g. Aldi, Auchan, Lidl, Penny, Spar, Tesco and drugstores). No authentication was required in verification. |
| [Lidl](https://www.lidl.hu/) | Public structured promotional cards (`data-grid-data`) | Regional offers and Lidl Plus prices retained separately, with published validity and region labels. |
| [Penny](https://www.penny.hu/) | Public server-rendered Nuxt product state | Promotional and PENNY-card offers. Prices in the source's minor units are converted to HUF. |
| [Auchan Online](https://auchan.hu/shop/friss-elelmiszer/tejtermek-tojas-sajt/tejek-tejitalok-novenyi-italok/tartos-uht-tej.c-6541) | Product JSON-LD, discovered product pages | Online offers only. Auchan's physical shop prices come from GVH separately. |
| [Coop Online](https://www.cooponline.hu/Tej) | Product JSON-LD and discovered product pages | Online offers, not prices at arbitrary physical Coop stores. |
| [GRoby](https://www.groby.hu/) | Public server-rendered product state | Online regular/promotional offers. No customer session or JavaScript execution is needed. |
| [SPAR](https://www.spar.hu/) | Public leaflet link discovery | Official offer/leaflet landing links available for human review; no prices inferred from ambiguous leaflet layouts. Direct listing pages can reject automated requests, so discovery uses the public homepage. SPAR physical quotes come from GVH. |
| [Cashmap](https://cashmap.hu/b2b) | B2B service advertises CSV/API supply | Catalogue searches redirected to registration. No public anonymous feed was verified. Existing authorized CSV/JSON import is usable; provider API access is still needed. |
| [Kifli](https://www.kifli.hu/), [Tesco Online](https://bevasarlas.tesco.hu/) | Product/catalogue requests returned 403 | Not bypassed. Sources remain visibly disabled; Tesco physical quotes are available through GVH. |
| [Aldi](https://www.aldi.hu/) | Homepage returned 403 | Use official GVH quotes for physical Aldi stores. |
| [Open Food Facts](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/), [Open Prices](https://prices.openfoodfacts.org/api/docs), OpenStreetMap | Existing opt-in adapters | Metadata, community observations and store discovery remain independently available. Their provenance/license caches are not silently mixed into GVH data. |

Cashmap and the blocked retailers are not described as working scrapers. Remaining aggregator adapters stay disabled unless their access and data meaning are verified. No paid subscription or provider contract was purchased. Retailer HTML/state is an observed public interface, not a stability-guaranteed partner API; daily runs may report parser changes.

## Data correctness

- Exact GVH product/shop responses feed physical basket comparisons. Chain minimum prices are never copied to every store. Missing and stale prices remain unknown, not zero.
- Product IDs are source mapped; synthetic catalog rows are preserved separately. Existing user receipts and histories are not deleted. GVH lacks an explicit brand field, so the catalog marks it unknown; literal name matches can satisfy a user brand hint while known conflicting brands remain excluded.
- Packaged goods round up by package. Goods whose sale unit is weight/volume use proportional pricing; piece requests for weighed goods require an explicit weight. Deposits remain separate amounts included in payable totals.
- Loyalty quotes are preserved for inspection and excluded from unconditional baskets. Stock remains unknown even when a price is present.
- GVH daily quotes expire at the next Budapest midnight. Repeated snapshots deduplicate identical daily quote content, while a return to an earlier price correctly restores its current pointer. A complete new snapshot removes current pointers for withdrawn prices/promotions; historical observations remain intact.
- Retailer web/leaflet listings have distinct ONLINE_STORE or PROMOTION_REGION scope and never enter physical-store arithmetic. Published dates are preserved; undated online offers get a 24-hour observation window. Every sample links to its source and exposes observation/validity times and conditions.
- The developer page retains expired listings for inspection and labels them expired. It does not treat them as currently available bargains.

## Verification

Backend fixtures contain small public source responses captured on 2026-12-05; they are parser regression data only, never seeded as current prices. Run `./mvnw -Dapi.version=1.44 verify` with Docker available. Frontend: `npm test` and `npm run build`.

With the live stack and at least one successful GVH refresh:

```sh
cd ../frontend
node scripts/verify-live-data.mjs
```

This verifies administrator isolation, image paste transport on both upload screens, real catalog-only search, real store-only comparison, and source-backed complete basket arithmetic. It creates and deletes an isolated guest; it does not claim OCR accuracy. Existing `verify-local-ai.mjs` remains the real-model inference test. Screenshots go to ignored `test-results/live-data/`.
