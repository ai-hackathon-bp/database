# Latest Windows release and six-item diagnosis

Owner/integrator: Codex. Task: list-coverage-04, 2026-12-05. Investigation is complete; the remaining matching defects below are not claimed fixed.

## Version and deployment

The user explicitly requested the newly published release. Initial tests had used Windows shopping-twin-02/V15; these were superseded after fetching origin/main. The currently running Windows stack was rebuilt from:

| Repo | Source commit |
| --- | --- |
| backend | d598bb7d8ea25d298c079270e2c66f7bae0121a5 |
| frontend | 40683efd083f07a653dca98a708b8cc5892600c9 |
| database | 7f4a60da4aab484f7efc0c05391cdb46c873299f |
| ai-runtime | b9eb10696adb1cb19369c1216678f06d21ef4099 |

All are on local `codex/list-coverage-04` checkouts. Source implementation is unchanged from the release. Frontend http://localhost:5173; backend http://localhost:8081; MariaDB3306. Preserve other projects on8080/8088/3307/3308 and all named volumes. OpenRouter remains private server-side configuration; Ollama stays optional/stopped.

A consistent 31,289,379-byte DB backup was written to ignored `database/.tools/backups/list-coverage-04-before-v18.sql` before startup. Flyway validated18 migrations and applied V16–V18 successfully; these migrations are immutable. Previewed canonical maintenance, then applied the29 exact-attribute groups/30 duplicate redirects through the authenticated existing admin endpoint, normalizing the new category metadata. Metrics immediately afterward: 8,500 canonical real products (including inactive history),10,375 scoped listings,30 redirects,19 multi-source products. Later quote refreshes add physical observations. This local database is separate from the Linux release's69,725-product snapshot; pulling code does not copy its data.

## Exact requested list, latest release

Fresh disposable guest, actual DeepSeek, no synthetic prices or existing user's history. Request: `tej, virsli, keménysajt, szaloncukor, tejföl, felvágott`; Budapest47.4979/19.0402, radius5km. Result:168 shops,0 complete baskets. Priced-item distribution:109 shops with0,5 with1,28 with2,26 with3. Thus the best coverage is3/6, not a fully priced basket.

| Input | Stores with a current price, including allowed substitutes | Finding |
| --- | ---: | --- |
| tej | 57 | Milk substitution works; four different actual products selected across shops. |
| virsli | 53 | New packaged-GVH fix/substitution works; four physical products priced. |
| keménysajt | 0 | Extracted as `other`/`kemenysajt`, no preferred product. Cheese pool excluded from initial retrieval. |
| szaloncukor | 0 | Bonbonetti280g selected from Auchan ONLINE_STORE evidence.123 active matching catalog titles,0 GVH mappings; no physical shop evidence in the resulting comparison. |
| tejföl | 29 | Mizo20%400g has verified physical quotes. |
| felvágott | 0 | Kometa125g selected from GRoby ONLINE_STORE evidence; generic `other` retrieval does not bring appropriate physical cold-cut candidates into the shortlist. |

Warnings: exact-shop refresh incomplete and semantic review bounded to48 alternatives. These affect completeness but do not alone explain the category/retrieval defects. No evidence that these products are out of stock; unknown price is not absence from shelves.

Code evidence: backend `product/ProductNormalizer.java:21` uses whole-word aliases, so `sajt` does not recognize compound `keménysajt`. `product/CatalogService.java` filters the initial category pool before the24-candidate shortlist. `shopping/StoreBaskets.java:68` limits the global pool to120/category before intention-specific review; then score/id ordering and12-item shortlisting at246–252 have no lexical relevance ordering. In the local catalog the first120 eligible `other` rows without presence prioritization span IDs144–816 and contain0 cold-cut titles, while GVH párizsi products exist from1481 onward. Cold cuts and candy share thousands of unrelated `other` entries. `StoreBaskets.java:276` bounds semantics to48 pairs, and `ShopQuoteRefresh.java:40` bounds external refresh to20seconds.

Control request `kemény sajt, párizsi` on the same release:168 shops,16 complete two-item baskets;74 priced cheese rows and16 párizsi rows. This proves that matching/retrieval affects coverage even when underlying physical prices exist. However it selected semi-hard Trappista for hard cheese, so this is not a correct workaround: hardness is not enforced as a requested product attribute. Check `shopping/SubstitutionRules.java:64` and initial matching constraints before treating any superficially fuller basket as a fix.

## Checks and reproducibility

- `docker compose -f compose.yaml -f compose.live.yaml -f compose.cloud.yaml up -d --no-deps --build --wait backend frontend`: both builds passed, frontend/backend/DB healthy. Backend package build skips unit tests; the upstream release's137-test CI is documented separately, not rerun here.
- `npm test` in current frontend:16 tests passed. The Docker build includes TypeScript/Vite; existing lazy avatar chunk warning unchanged.
- Live exact-list and control scripts used guest auth, POST shopping-lists, PATCH confirmed items, POST resolve-products, POST compare; API evidence plus Chromium desktop/mobile inspection passed. Map labels are positive partial sums or `Price unknown`, not0Ft. No mobile horizontal overflow. Both disposable owners deleted.
- Private local reproduction/evidence: `database/.tools/diagnose-list-coverage.mjs`, `list-coverage-evidence-v18.json`, `list-coverage-evidence-v18-control.json`, associated run logs/screenshots and `catalog-coverage-v18.tsv`. All ignored; contain no API keys. Run from database: `node .tools/diagnose-list-coverage.mjs`; control takes text and a safe output tag as arguments.
- No production source/API/schema modifications made in this investigation. Only coordination docs are published. Root screenshots and backend/HELP.md preserved.

## Zero-price task disposition and next owner

Earlier map-price-03 frontend fix is archived locally at ed51743 on `codex/map-price-03`; its14-unit/build/browser/live proof passed, but it must not overwrite the new estimated/substitution implementation. Latest upstream already fixes wholly unpriced markers; current browser verification confirms that behavior. Its V15 evidence is historical, not the current diagnosis.

Next owner: backend matching/integration agent. Add compound/synonym normalization and hard product-type constraints; retrieve relevant intent candidates before caps, including appropriate physical alternatives for generic cold cuts; schedule bounded quote/semantic work fairly across intents and expose unpriced-item reasons in UI. Add regressions for this exact six-item input and hard-vs-semi-hard cheese. Keep online/chain evidence distinct from physical quotes; candy may still remain legitimately partial until applicable store evidence is available. Do not manufacture complete baskets or silently weaken the user's intent.
