# Current live-source implementation

The verified 2026-12-05 implementation, source matrix, access results, price-scope rules and daily scripts are documented in [LIVE_DATA.md](LIVE_DATA.md). That document supersedes the earlier GVH/retailer-disabled status below. Open Food Facts/Open Prices licensing boundaries remain unchanged.

# Data sources and verified integration boundaries

Research checked 4–5 December 2026. A reachable public website is not evidence that automated collection or redistribution is authorized. No private endpoints, authentication bypasses, anti-bot circumvention or undocumented scraping are implemented.

## Implemented adapters

| Source | Status and scope | Provenance, limits and caveats |
| --- | --- | --- |
| Synthetic demo | Enabled in demo profile; physical-store fixture scope | 108 products, 12 synthetic stores across 11 chains, 1,295 initial observations including a conditional offer. Every row marked synthetic. |
| CSV / JSON | Fully working authorized local imports | Required IDs, HUF amount, dates, scope and source URL; row errors; immutable observations and idempotent `(source, externalId)` keys. Imports do not authorize reuse of data. |
| [Open Food Facts API](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/) | Real barcode metadata GET, opt-in | Documented `/api/v2/product/{code}` with field selection; 24-hour persistent cache including not-found responses. Current docs specify 15 product reads/min/IP; this adapter spaces calls at least 5 seconds apart. No search-as-you-type external calls. Identifying User-Agent. ODbL provenance kept separately; product images can carry separate licensing. Not a current retail price source. |
| [Open Prices API](https://prices.openfoodfacts.org/api/docs) | Real public observation GET, opt-in | Verified `/api/v1/prices?product_code=…&size=50`; live OpenAPI schema uses `items`, `page`, `pages`, `size`, `total`. Saves raw observation ID, date, location and barcode in an isolated table. One bounded page per requested barcode; no claim of comprehensive prices. ODbL. Unknown local mappings remain unresolved; observations are not promoted to current offers. |
| [OpenStreetMap / Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) | Real bounded store import, opt-in | Supermarket/grocery/convenience nodes/ways/relations, center coordinates, OSM identifier deduplication, 24-hour persisted geographic cache; maximum 5 km per discovery. Uses POST, 30-second request timeout, rate spacing, and identifying User-Agent. ODbL attribution required. |
| [Private.coffee Overpass](https://overpass.private.coffee/) | Configured default instance, disabled until `OSM_ENABLED=true` | Its published terms allow use in any project, including commercial projects, with fair resource use and no personal information in requests. Discovery sends only an admin-selected public region. Configure `SOURCE_CONTACT`. |
| [OSM map tiles](https://operations.osmfoundation.org/policies/tiles/) | Browser-loaded when a map is viewed | Correct HTTPS tile URL, visible attribution, normal browser cache and Referer. No bulk/offline tile download or prefetching. Automated tests block external tiles. Keep list view available on network failure. |

The main `overpass-api.de` instance’s current policy restricts consumer/commercial application use. The adapter rejects that host and uses a separately verified permitted configurable instance. This is a source-policy decision, not a technical workaround.

## Disabled feeds

| Candidate | Verified page | Blocker |
| --- | --- | --- |
| GVH Árfigyelő | https://arfigyelo.gvh.hu/ | Public web app exists; no supported permitted programmatic access verified. `GVHArfigyeloAdapter` deliberately disabled. Highest priority next integration after obtaining documented access. |
| Kifli | https://www.kifli.hu/ | Separate disabled registry adapter; permission, documented interface, and physical-versus-online scope unresolved. |
| Auchan | https://auchan.hu/ | Same blocker. |
| Tesco | https://bevasarlas.tesco.hu/ | Same blocker; online grocery prices cannot stand in for physical stores. |
| Lidl | https://www.lidl.hu/ | Same blocker; flyer conditions and validity need explicit treatment. |
| ALDI | https://www.aldi.hu/ | Same blocker. |
| PENNY | https://www.penny.hu/ | Same blocker. |
| SPAR / INTERSPAR | https://www.spar.hu/ | Separate disabled source identifiers; same blocker. |
| Cashmap | https://cashmap.hu/ | Unverified research candidate; no retrieval implemented. |

Retailer URLs above are configuration/research candidates, not a claim that their APIs or permission were verified.

## Aggregator research

The following supplied homepages were opened during implementation. None is automatically authorized as a data feed.

- [GeoBuyer](https://geobuyer.hu/): describes a Hungarian promotional flyer aggregator; no supported import API verified.
- [Frisske](https://frisske.hu/): consumer grocery comparison page; no supported import API verified.
- [myko](https://myko.hu/): consumer basket and retailer comparison page; no supported import API verified.
- [leltem](https://leltem.hu/): the research browser could not access the page; no interface or authorization verified.
- [Akciom](https://akciom.hu/): promotional flyer/product comparison page; no supported import API verified.
- [Bármiár](https://barmiar.hu/): list and comparison interface; no supported import API verified.

All remain disabled registry scaffolds. Request documented exports or agreements; prefer primary retailer sources.

## Synchronization and imports

Configured Budapest schedules: stores 02:00, metadata 03:00, prices 05:00; hourly stale checks. Raw-image retention runs at 04:30. Global synchronization and each network source must be enabled. Startup does no external synchronization.

HTTP connections time out in 8 seconds; requests in 30 seconds. Up to three transient retries use exponential backoff; Retry-After seconds or HTTP dates are respected. Longer cooldowns abort the current job and are retained rather than retried early. Last good observations are never removed on network failure. Per-source in-process locks prevent overlapping runs in the intended single-replica deployment. Every source run has counts, timestamps and error status.

The MVP defaults to a 48-hour freshness threshold for eligible local offers, configurable with `PRICE_STALE_THRESHOLD_HOURS`. `SOURCE_STALE_HOURS` supports overrides such as `csv=24,json=24`. Multi-instance leases remain follow-up work. Conditional memberships, coupons and multibuy offers are excluded without verified satisfaction. Expired and online-scope observations never price a complete physical-store basket.

Import JSON is an array; CSV headers use the same keys as [price-import.example.json](price-import.example.json). Use unique external IDs per immutable observation. Repeating an ID is a no-op, not an update. New current-offer pointers replace the previous same-source product/store/price-type/scope/membership offer. Row numbering starts at 2 (CSV header convention, also used in JSON error reports).

## Live verification

The official Open Prices schema was retrieved successfully and used to correct the adapter’s pagination parameter and response collection name. This verifies the contract, not live coverage for Hungarian grocery stores. Default startup keeps all network adapters off. Concrete source-probe results are recorded in `IMPLEMENTATION_STATUS.md`; do not infer successful data synchronization from the existence of an adapter.

The public OFF barcode probe returned status 1; Open Prices returned one observation using the verified schema; a 300 m Budapest Overpass probe returned an upstream database/socket runtime error in an HTML response, so live store discovery could not be verified. These checks sent only public example identifiers/coordinates. No personal data was sent and no probe observations were promoted into the application’s current price catalog.

Explicit demo refresh appends new synthetic observations and advances current pointers; older synthetic observations remain historical. Startup renews synthetic fixtures older than 24 hours, so a later demo still reproduces the scenario. It does not refresh or alter real observations.
