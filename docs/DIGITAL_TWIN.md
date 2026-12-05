# Digital Twin model and learning

The twin models observed purchasing behavior, not psychological traits. It does not infer sensitive personal characteristics.

## Structured durable evidence

`receipts` and reviewed `receipt_items` produce unique `purchase_events` only inside the confirmation transaction. `twin_preferences` holds one inferred or explicit record per user/category/product; `preference_evidence` joins back to events and receipt IDs. User-specific intention aliases, explicit rejections and preference event history are separate normalized records.

Each inferred preference exposes product/brand/package, observation count, most recent purchase, source, score, heuristic confidence, and evidence receipt IDs. Store choices and spending are retained through receipts/sessions. Average observed spending and receipt counts are calculated from confirmed history; speculative price sensitivity, psychological attributes, and predicted shopping frequency are not inferred.

## Deterministic evidence scoring

For each product, only distinct confirmed receipt IDs count as observations. Multiple lines of the same product on one receipt cannot inflate frequency. Purchases predating a twin reset are excluded by their confirmation timestamps.

- `recencyScore = mean(exp(-daysSincePurchase / 90))`
- `inferredScore = distinctReceiptCount + 0.1 × recencyScore`
- `confidence = min(0.95, 0.4 + 0.1 × distinctReceiptCount)`

The recency bonus is below one whole observation, so repeated confirmed evidence dominates a one-time substitution. Ranking adds large weights for explicit preferences and the current explicit product choice. Exact barcode lookup restricts candidates to the matching identifier before ranking. Aliases, normalized names and categories identify candidate sets. Rejected products and mismatched brand/dietary constraints are filtered out before ranking.

Product/brand/package preferences are currently represented by the same selected product record. Separate category-level brand/package editing is deferred. Exact package arithmetic still uses the selected product’s standardized amount, unit and multipack count.

## Local AI uses this user’s context

In OpenRouter or Ollama mode the model receives requested quantity/unit, compatible real catalog candidates and this user’s saved defaults/confirmed purchase counts. Retrieval filters hard constraints before top-K across the full catalog. The model selects a supplied product ID; it can retain the habitual brand/variant while adapting package size. A guess without personal evidence is labeled `CLOUD_AI_GUESS` (or `LOCAL_AI_GUESS` in local mode); evidence-backed context is labeled `CLOUD_AI_PERSONALIZED` (or `LOCAL_AI_PERSONALIZED` in local mode). It never invents receipt history or prices. Matching is committed only if list, preferences and dietary settings have not changed during inference.

## Deterministic demo scenario

The isolated demo starts with two confirmed Coca-Cola receipts. Its score is just over 2. A first Pepsi receipt has score just over 1 and cannot displace Coca-Cola. After three distinct confirmed Pepsi receipts, its score is just over 3 and it becomes the next cola match. Explanations use the actual receipt count, not a fabricated “last five” claim.

Confirmation locks the user row, then the owned receipt, inserts unique events, updates reconciliation status, rebuilds inferred preferences and commits. A second confirmation returns the existing result. SHA-256 deduplication is scoped to the current user, so two users may independently upload the same image without learning from each other.

## User control

- **Prefer by default:** saves a product as guidance for brand, variant and usual package in that category. Current-item brand/dietary/quantity requirements take precedence; choosing an exact product on the current list remains a hard choice.
- **Reject:** prevents that product appearing in matching, including after a rebuild.
- **Allow again:** removes the rejection.
- **Return to learning:** removes the explicit override.
- **Reset:** removes all preferences, aliases and rejections, and sets a cutoff so older receipt evidence cannot immediately recreate them.
- **Delete receipt:** cascades its purchase evidence, then rebuilds inference from remaining receipts.
- **Delete account:** removes all personal relational records and private raw uploads.

Deleting a learned preference is implemented as an explicit rejection. Resetting the twin retains receipt history, clearly explained in the UI. A new confirmed receipt after reset starts learning again. Unknown and not-purchased matches never penalize a product or count as purchase evidence.

## Limitations

The model does not yet infer calibrated price sensitivity, predict next purchases, or rank stores by preference. Reconciled substitutions are retained as evidence but do not form a separate probabilistic substitution model. There is no cross-user learning and no household sharing.
