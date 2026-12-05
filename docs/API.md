# API

Base path: `/api/v1`. [Swagger UI](http://localhost:8080/swagger-ui/index.html) and [OpenAPI JSON](http://localhost:8080/v3/api-docs) are available after sign-in. Sessions are HTTP-only cookies; role is derived server-side. Every mutating request requires CSRF, including registration, login and demo creation.

1. `GET /auth/csrf` returns `{token, headerName}` and establishes a session.
2. Send the cookie and `X-CSRF-TOKEN` on mutations.
3. Login rotates the session ID. Refresh CSRF after sign-in and after logout.
4. Cookies use SameSite=Lax, HTTP-only, and Secure by default outside the demo/dev local profile.

Errors use meaningful HTTP status codes. Controller errors include `{status,message,correlationId}`; security errors include `{status,message}`. Ownership failures are 404, stale version edits are 409, unauthenticated is 401, and authorization/CSRF failures are 403. Paginated collections accept zero-based `page`, with a fixed maximum 50 records per response.

| Area | Routes |
| --- | --- |
| Authentication | `GET /auth/config`, `GET /auth/csrf`, `POST /auth/register`, `/login`, `/demo`, `/logout`, `GET /auth/me` |
| User | `GET`, `PATCH`, `DELETE /users/me` |
| Lists | `POST`, `GET /shopping-lists`; `POST /shopping-lists/scan`; `GET`, `PATCH`, `DELETE /shopping-lists/{id}`; `POST .../{id}/resolve-products`, `.../{id}/compare` |
| Products | `GET /products/search?q=&page=`, `/products/{id}`, `/products/barcode/{barcode}`, `/products/external/barcode/{barcode}` |
| Stores | `GET /stores/nearby?latitude=&longitude=&radius=`, `/stores/{id}`, `/stores/{id}/offers?page=` |
| Comparisons | `GET /comparisons/{id}`, `/comparisons/{id}/stores/{storeId}`; `POST /comparisons/{id}/recalculate` |
| Sessions | `POST /shopping-sessions`; `GET`, `PATCH /shopping-sessions/{id}`; `POST .../{id}/complete` |
| Receipts | `POST /receipts/scan`; `GET /receipts?page=`; `GET`, `PATCH`, `DELETE /receipts/{id}`; `POST .../{id}/reconcile`, `.../{id}/confirm` |
| Twin | `GET /digital-twin`, `/preferences`, `/history?page=`; `POST /digital-twin/preferences`; `PATCH`, `DELETE /digital-twin/preferences/{id}`; `POST /digital-twin/reset` |
| Notifications | `GET /notifications`; `PATCH /notifications/{id}/read` |
| Uploads | `GET`, `DELETE /uploads/{id}` (owner only) |
| Sources | `GET /sources` (signed-in transparency summary) |
| Admin | `GET /admin/metrics`, `/admin/sources`, `/admin/ingestion-runs?page=`; `POST /admin/sources/{sourceId}/sync`, `/admin/import/prices`, `/admin/stores/discover`, `/admin/open-prices/{barcode}` |

## Key requests

Create a list: `{ "text": "2 bottles of cola\n1 L milk\n10 eggs\nBread" }`. Demo users can instead send `{ "fixture": "shopping-list" }`.

Image scan: multipart `file` (JPG, PNG, WebP, max 8 MB). Unrecognized images produce an empty editable review with an explicit warning. Recognized fixture bytes are usable only in a demo session.

List PATCH: `{version,title,items:[{id?,rawText,intent,quantity,unit,brandHint,packageSizeHint,dietaryConstraints,confirmed,productId}]}`. Units: `PIECE`, `G`, `KG`, `ML`, `L`; constraints are comma-separated tags. Resolve requires all items reviewed/confirmed. Selected products are revalidated against constraints.

Compare: `{latitude:47.4979,longitude:19.0402,radius:3}`. Recalculate: `{itemId,productId}`. Selection must be a compatible candidate belonging to the comparison’s list.

A basket response contains `store`, `lines`, `coverage`, nullable `total`, `knownSubtotal`, `confirmedSubtotal`, `depositTotal`, matched/unmatched/uncertain/priced counts, coverage percentage, stock certainty, freshness and nullable savings. A line’s `unitPrice` and `lineTotal` are null when unknown.

Start session: `{listId,storeId}`. Check off: `{itemId,purchased:true}`.

Receipt scan: multipart `file?`, `fixture?` (`pepsi-1`, `pepsi-2`, `pepsi-3`), `sessionId?`. No file creates an empty manual draft. Return includes `duplicate:true` when deduplicated.

Receipt PATCH: `{version,storeName,storeId,purchasedAt,total,items:[{rawDescription,productId,quantity,unitPrice,lineTotal,barcode,sessionItemId,matchStatus}]}`. Purchase date is ISO 8601. Confirmation: `{confirmed:true}`. The backend checks line totals and receipt total within 1 HUF rounding. Confirmed receipts are immutable; delete and re-enter if necessary.

Reconciliation values: `EXACT_MATCH`, `EQUIVALENT_PRODUCT`, `SUBSTITUTION`, `UNPLANNED_PURCHASE`, `NOT_PURCHASED`, `UNKNOWN`. Automatically unmatched planned items are returned in `notPurchased`. Unknown/not-purchased lines do not generate learning events.

Explicit preference: `POST /digital-twin/preferences` with `{productId,action:"PREFER"|"REJECT"|"CLEAR"}`. Deleting a preference rejects that product so rebuilding old evidence does not immediately restore it. Reset excludes earlier receipts from future inference but retains purchase history.

Source imports are multipart `file` in CSV/JSON. The result is `{imported,duplicates,errors:[{row,message}]}`; provenance and immutable observation IDs are retained. External reads never automatically transmit user receipts or lists.

Frontend response types are hand-maintained in `frontend/src/types/index.ts`; automated OpenAPI type generation is deferred because read projections currently have flexible response schemas.

## Mobile and local AI additions (2026-12-05)
POST /auth/guest creates/restores an owner-scoped guest; optional registration upgrades it. GET/PUT /shopping-lists/{id}/preferences persists location/chains/ranking. GET /shopping-lists/{id}/comparison returns the latest owned comparison. GET /shopping-sessions lists owned sessions; estimatedTotal is a snapshot.
GET /auth/config reports aiProvider=mock, ollama or openrouter. Uploaded scans invoke local inference in Ollama mode or cloud inference in OpenRouter mode; explicit fixture requests remain synthetic. Shopping-list GET responses retain extraction.provider, extraction.mocked and extraction.warning after refresh. AI busy/unavailable/invalid/currency responses are 429/503/502/422 with existing safe error shape. Receipt human review/confirmation and owner checks are unchanged.

## Administrator developer tools

When DEV_TOOLS_ENABLED=true, ADMIN sessions can GET `/api/v1/admin/dev/state` (jobs, runs, bounds, counts, schedule), GET `/samples?source=gvh`, GET `/documents`, and POST `/refresh?source=all&sample=true`. Refresh returns HTTP 202 and a durable job ID immediately; poll state. POST requires CSRF. Unsupported/disabled sources return 400, an active job returns 409. The developer page is `/dev`; ordinary users cannot access the API. `/auth/config` adds `catalogMode` and `devTools`.


## Full catalog coverage and personalized matching

`GET /admin/dev/state` adds `collectionMode` and `catalogCrawls`: `sourceId`, `status`, `cataloguedProducts`, `discoveredPages`, `completedPages`, `failedPages`, `unavailablePages`, timestamps and `errorReason`. Full `sample=false` refresh has no page/product cap. `sample=true` remains a small diagnostic request. COMPLETE describes the accessible source feed; SPAR is explicitly document-only.

Products add `catalogActive` (inactive source records are retained for existing references but excluded from new live searches) and `packageKnown`; false prohibits price arithmetic even though legacy numeric fields remain populated. List items add `matchingProvider` and a JSON-string `matchingContext` with owner-scoped preference product/evidence IDs and requested quantity/unit. Local match types are `LOCAL_AI_PERSONALIZED`, `LOCAL_AI_GUESS`, `CLOUD_AI_PERSONALIZED`, `CLOUD_AI_GUESS` or `UNRESOLVED`; explicit current-item choices retain deterministic provenance. In Ollama mode typed lists also invoke the model. Inference commits are conditional on unchanged list/twin/settings state (409 on conflicting edits).

Comparison creation and recalculation may return `quoteWarnings` when exact-shop refresh fails or exceeds its 20-second budget; valid cached observations remain eligible. Reading an existing comparison performs no retailer network calls. V10 orders overlapping snapshots, including empty responses, by their fetch-start time to prevent stale withdrawal/restoration.

OpenRouter mode uses `aiProvider=openrouter` in `/auth/config` and `matchingProvider=openrouter/deepseek/deepseek-v4.1-flash`. No API response contains the server key. See CLOUD_AI.md for processing and error contracts.

## Planning recommendations (recommend-06)

Comparison lines optionally add `planningEstimate`, `assortmentUnconfirmed`, `depositUnconfirmed`, `referenceOfferKeys` and `chainPriceFactor`. A planning line is `priceStatus=ESTIMATED`, `estimateMethod=PLANNING_MARKET_MEDIAN`; physical `evidenceIds` remains empty and an unconfirmed assortment has no `listingEvidenceId`. Its range/score are heuristic, not verified prices or stock. Basket summaries add `planningEstimateItems`, `assortmentUnconfirmedItems` and `depositUnconfirmed`. Known deposits are included; unknown fees may be additional. Existing `ESTIMATED_COMPLETE`, verified-only savings and owner checks remain. No endpoint or mandatory client input is added. See CANONICAL_BASKETS.md and ADR-0005 for evidence ordering and calculation.


### Asynchronous catalog maintenance (administrator only)
- `POST /admin/catalog/canonicalize/jobs?dryRun=true&limit=100`: HTTP202 `{id,status,dryRun,startedAt,finishedAt,result,error}`. Status is RUNNING, COMPLETE or FAILED. Requires CSRF. Busy =>409; limit outside1–1000=>400.
- `GET /admin/catalog/canonicalize/jobs/latest`: same job snapshot; HTTP204 if this process has no job. Never starts work. One job per process; latest status is in memory and cleared on restart. Existing synchronous endpoint remains compatible.
