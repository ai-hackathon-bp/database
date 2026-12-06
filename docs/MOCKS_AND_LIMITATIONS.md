# Technical truth and presentation boundaries
Task pitch-09; local Windows verification on 6 December 2026. This document distinguishes current rehearsal evidence from earlier tests and implemented-but-not-demonstrated capabilities.

## Pitch-12 claim audit — four-minute format

Updated 6 December 2026 from source inspection and the deploy-11 handoff. No new runtime rehearsal or account mutation was performed for this documentation task. Current frontend deployment is a9fc261; the older version line below records the pitch-09 evidence baseline. The three-minute stage schedule is superseded by [the four-minute script](PITCH.md) and separate two-minute Q&A.

| Supplied draft claim | Supported wording for this presentation |
|---|---|
| Every upload improves accuracy | Reviewed, confirmed purchases add evidence; background learning may use it. Improvement per receipt and predictive accuracy are not measured. Upload alone is not confirmation. |
| It saves me money | Saving money is the goal. The selected demo baskets contain estimates; no verified or realized saving is demonstrated. Use “helps me spend better” as the current promise. |
| Spending habits | Account data includes confirmed receipt counts, average/total recorded spending, product/category evidence and associations. Synthetic histories do not prove population patterns. |
| Intended versus real spend | Shopping intent and receipt records are part of the application workflow. No validated intended-versus-actual spending analytics is demonstrated here. The prepared single-cola receipt is not a receipt for the newly entered three-item list. |
| Time of day and distance travelled | Stored purchase timestamps and straight-line store distances do not establish validated shopping-time habits or an actual travelled route. Omit these claims from the current demo. |
| Product popularity | Personal purchase counts are visible. A cross-customer popularity/intelligence product is not demonstrated. |
| Mini-surveys after receipts | No implemented survey/questionnaire flow found in the inspected application source. Future experiment only, not a feature to promise or click. |
| Rare and valuable consumer data | The link between intentions and confirmed choices is a potential source of business value. Uniqueness, buyer willingness to pay, retention, revenue and a defensible moat are unvalidated. |
| Aggregated insights sold with consent | Proposed future business hypothesis. No commercial insights pipeline, anonymization guarantee, separate sharing opt-in flow or buyer agreement is implemented by this pitch task. |
| It gets smarter | “It learns from what I confirm” describes the evidence loop. No per-user foundation-model training, guaranteed instant preference change or proven accuracy curve. |

Source checks: frontend Profile.tsx/TwinAnalytics.tsx; backend ProfileService/TwinService; StoreService distanceType=STRAIGHT_LINE; ADR-0005 price model; existing receipt/semantic-worker evidence map below. A missing term search alone is not a proof of absence; claims are limited to what the inspected implementation and demo establish.

## Version and runtime — pitch-09 baseline
Current inspected/deployed application: frontend `40f7a816b95cff6d0abebde84239446d0672f167`; backend `ab3cd459463c102f19bcd98f11ea6744d98966b5`; database deployment baseline `73d8b642d7ca68ff9ac64fd11f1ff928d14b3d4e`; ai-runtime `b9eb10696adb1cb19369c1216678f06d21ef4099`. Flyway V19. Pitch-09 changes documentation and dedicated demo data, not application code.

Local frontend http://localhost:5173, backend http://localhost:8081. Current AI provider: `openrouter/deepseek/deepseek-v4.1-flash`; optional local Ollama is stopped. Local web hosting is not fully local inference. Public shoppingt.win availability was not verified in this preparation.

## What is real, synthetic or illustrative
| Part | Actual status | Safe claim |
|---|---|---|
| Typed-list/image interpretation | Actual cloud provider in current live mode; review is still required. | “The model interprets the input; the user reviews it.” |
| Product suggestions | Catalog-bound candidate IDs, owner evidence/context, backend validation. | “History can change the suggested catalog product.” |
| Anna/Bence histories | Three labelled synthetic receipts each, processed through real scan/review/confirmation/learning. | “These are demo histories; model calls and persistence are real.” |
| Prepared receipt | Image already scanned and reviewed, not yet confirmed. | “Scanned earlier; confirmation is live now.” |
| Store map and baskets | Actual local catalog/store records and current engine; selected rehearsal results all estimated-complete. | “Nearby planning baskets with estimates.” |
| Profile Account data | Actual calculations from the selected account's records, which are synthetic in these demo accounts. | “These are this demo account's records.” |
| Profile Sample dataset | Explicit illustrative chart mode. | Never describe it as users, traction or actual spending. |
| Avatar/graph decoration | Visual representation; decorative graph elements are not additional learned facts. | “A view of the profile,” not proof of model quality. |
| Named example/fixture buttons and mock mode | Deterministic/synthetic examples still available. | Disclose mock mode; not evidence of live inference. |
| Payment/checkout/booking | Not implemented in the demonstrated loop. | Shopper decides and purchases outside the app. |

No real personal receipt or third-party account was used to seed these profiles. Synthetic store names explicitly say SYNTHETIC DEMO. Do not infer nutrition, health, personality or demographics from the demonstration.

## AI versus deterministic application logic
- Cloud AI: input extraction, semantic catalog choice, structured purchase patterns and bounded semantic substitution assistance.
- Deterministic: canonical identity/eligibility gates, package arithmetic, totals/deposits, estimate arithmetic, evidence counts/recency, ownership and state transitions.
- This is contextual personalization with persisted structured evidence, not demonstrated per-user foundation-model fine-tuning or autonomous purchasing.
- Confirmation records evidence and increments the Twin version; semantic work runs in a durable background queue. “Saved receipt” is not “model finished”. The worker validates cited product/receipt IDs and version before applying output.
- Ordinary learned habits exclude substitution/contextual-substitution events. Accepted alternatives can be represented without becoming usual intent. Review/reconciliation quality still matters.
- Model-generated probabilities and evidence scores are not calibrated accuracy measures. Bounded outputs reduce fabrication risk, but wrong semantic matches remain possible.
- Substitution refresh is capped at 2 calls of 24 pairs and has version-aware cached results; this is not a cap on extraction, item matching, learning or all calls in a journey.

## Price provenance and estimates
Implemented live source types are documented in the database repository's LIVE_DATA.md and source code:
- GVH Árfigyelő provides physical shop/catalog observations and selected exact-shop quotes.
- Official Lidl/Penny data provides scoped promotional observations; conditional offers are retained separately and excluded when eligibility is unknown.
- Auchan Online, Coop Online and GRoby provide online listings. They do not prove a price or stock level at an arbitrary physical branch.
- SPAR's direct adapter discovers leaflet links; it does not invent numeric prices from unread layouts. Physical quotes can separately come from GVH.
- OFF/Open Prices metadata is separate provenance, not automatically a current retail offer. Blocked/restricted feeds are not bypassed.

Source integrations are real code, not a guarantee every source is fresh today. Both prepared comparisons returned an exact-shop refresh warning. Their three-item baskets had **0 fully verified complete /168 estimated-complete** results each.

Planning estimates use existing eligible unconditional references for the **same canonical product**, with one vote per retailer chain and a median. A chain factor is inferred from matched-product ratios, shrunk toward 1 and bounded 0.75–1.35; fewer than 3 matches uses 1. Amounts are rounded in HUF. Displayed 70–135% ranges and 0.3 confidence are heuristic indicators, **not trained regression accuracy or statistical confidence intervals**.

Estimates are response-only planning values. They do not create source observations, assert stock, or manufacture assortment evidence. Recent negative evidence can block an item. Unknown/conflicting deposits remain flagged and are not silently treated as known zero.

Current/historical/estimated labels must remain visible. Missing is not zero. Estimated complete means the list has planning values, not verified prices or shelf availability.

Savings in the comparison code require a suitable verified complete baseline and matching selected product IDs; the baseline is the most expensive eligible verified complete basket in the comparison, not the user's habitual shop or a market average. Different products/packages, stale/online/estimated amounts and incomplete deposit treatment must not be casually called equivalent savings. No household average or realized saving has been measured.

## Fresh verification and failures
**Passed preparation:** both persistent owners have 3 confirmed synthetic receipts; actual OpenRouter semantic profiles; generic cola resolves to each owner's learned product with CLOUD_AI_PERSONALIZED. Three-item lists cola/tej/kenyér resolve, comparisons persist, pending receipts exist, profiles render with Account data.

**Browser rehearsal:** a fresh typed list through review/products and comparison succeeded (list 80; product step 4.3s, comparison response another 5.3s). Both owners' personalized product badges were visible. Both pending receipt forms allowed confirmation after the review checkbox; neither receipt was actually confirmed in this UI rehearsal. API confirmation had already created the three receipt histories. A first automation attempt timed out because it checked a button before React rendered; fixing the test's wait allowed the flow to proceed, without an app change.

Anna's learned product is regular Coca-Cola 0.33 L. Bence's final product is Pepsi Cola Zero 1.5 L. The user explicitly requested a Coca-Cola/Pepsi contrast. The first preparation accepted another cola variant from a broad category search; the private helper now validates the actual Pepsi brand. Only Bence's own synthetic receipts62–65 were removed and replaced with three Pepsi receipts and pending receipt 69. Anna and both login identities were preserved. Fresh browser-entered cola lists 85/86 returned the correct distinct products with CLOUD_AI_PERSONALIZED and COMPLETE semantic learning for both. This verifies a brand contrast, not price equivalence between the different packs.

**Failed broader check:** `frontend/scripts/verify-shopping-twin.mjs` with cloud mode and no restart confirmed three synthetic Coca-Cola receipts and personalized generic cola, then stopped at unresolved explicit “Coca-Cola Zero”. Its disposable owner was cleaned up. The full script did not pass; do not reuse older success claims as today's result. No code change was made to hide or repair this during pitch preparation.

**Financial evidence gap:** both current three-item comparisons had zero fully verified complete baskets. No valid same-product verified savings pair was found for this stage list. This is a missing price-data proof, even though planning results render.

Earlier Windows start-08 production build/health/mobile/profile checks and prior Linux/backend/frontend test results remain historical evidence in their own handoffs. Pitch-09 does not claim a fresh full test suite, load test, restart test or human timed rehearsal.

Private evidence: database/.tools/pitch-09/demo-report.json and preparation/rehearsal logs. Credentials, auth state and local receipt images remain ignored, outside Git.

## Engineering and product limits
- Product retrieval/variant constraints can leave a specific query unresolved. Suggested substitutes do not prove nutritional or formulation equivalence; explicit user constraints and review matter.
- No guaranteed stock, driving route, multistore route optimization or purchase execution. Map distance is straight-line.
- Crawling is resumable **and bounded**, not unlimited: default 150 pages/200 requests/600 seconds per source execution, plus depth/no-progress and response-size limits. A complete feed traversal is not complete national shelf coverage.
- Price coverage and reference density differ between this Windows database and the Linux deployment. Do not mix their counts.
- Current UI is English; Hungarian grocery input is supported. Broad-language or market quality is not established by this demo.
- Uploads support image formats, not a demonstrated PDF receipt flow. Cloud image processing requires network and review.
- Owner scoping, CSRF, private upload access and deletion controls exist; cloud processors still receive relevant input/context. No compliance certification, security audit or production readiness claim is made.
- Current deployment is for a demo workload. In-process rate limits, job/worker capacity and operational storage need further production review; no scale benchmark exists.
- Optional local inference has a separate earlier integration history. Do not claim today's live calls ran on local GPUs.
- Account/reset/history controls can erase the prepared proof. Use only dedicated demo profiles and do not reset them before presentation.

## Implementation evidence map
Paths are relative to sibling repositories; inspect the pinned commits above:
| Behavior | Source |
|---|---|
| Confirmed evidence, recency, substitution exclusion | backend/src/main/java/com/baskettwin/digitaltwin/TwinService.java |
| Evidence scoring | backend/src/main/java/com/baskettwin/ai/rules/LocalRulesConfiguration.java |
| Durable semantic learning | backend/src/main/java/com/baskettwin/ai/ollama/SemanticTwinLearning.java |
| Catalog-bounded inference | backend/src/main/java/com/baskettwin/ai/ollama/OllamaProductMatching.java |
| Intent gates and retrieval | backend/src/main/java/com/baskettwin/product/ProductIntent.java; IntentProductSearch.java |
| Per-store baskets and compatible alternatives | backend/src/main/java/com/baskettwin/shopping/StoreBaskets.java; SubstitutionRules.java |
| Bounded semantic pair assistance | backend/src/main/java/com/baskettwin/ai/ollama/SubstitutionSemantics.java |
| Verified baseline and savings eligibility | backend/src/main/java/com/baskettwin/shopping/ComparisonService.java |
| Response-only planning prices | backend/src/main/java/com/baskettwin/pricing/PlanningPriceModel.java |
| Actual/sample profile separation | frontend/src/features/digital-twin/Profile.tsx |
| Review/confirmation UI | frontend/src/features/receipts/ReceiptReview.tsx |

Further reading in the database repo: docs/CLOUD_AI.md, docs/LIVE_DATA.md, docs/SHOPPING_TWIN.md, docs/CANONICAL_BASKETS.md and docs/decisions/ADR-0005-planning-recommendations.md.
