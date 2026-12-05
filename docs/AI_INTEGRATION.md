# AI integration contracts

The only current provider selection is `AI_PROVIDER=mock`. No provider SDK, key, paid endpoint or external OCR is used. Setting an unsupported provider fails startup rather than silently pretending to use it.

Every provider is a constructor-injected Java interface under `com.baskettwin.ai.contract`. Typed inputs and outputs are nested Java records in `ai.dto.AiModels`. Implementations use `@ConditionalOnProperty(name="app.ai-provider",havingValue="mock")`.

| Interface | Input | Output |
| --- | --- | --- |
| ShoppingListExtractionProvider | fixture identifier, optional manual text, file hash | structured intentions + metadata |
| ReceiptExtractionProvider | fixture identifier, file hash | store/time/currency/total + receipt lines + metadata |
| ProductMatchingProvider | intention, brand, dietary requirements, evidence-bearing candidates, explicit selection | preferred product, alternatives, match type, explanation + metadata |
| PreferenceInferenceProvider | per-product confirmed observation counts, recency score and receipt IDs | structured preference score/count + evidence metadata |
| ShoppingRecommendationProvider | already-calculated basket count, best store and savings | user-facing deterministic guidance + metadata |

Metadata includes `confidence`, `provider`, `mocked`, `evidenceReceiptIds`, `humanCorrectionSupported`, `status`, and `warning`. Confidence is a heuristic, not a calibrated model probability.

Example intention:

```json
{"rawText":"2 üveg kóla","normalizedIntent":"cola","category":"cola","quantity":2,"unit":"PIECE","brandHint":null,"packageSizeHint":null,"dietaryConstraints":[],"confidence":0.96,"confirmed":false}
```

## Mock behavior

- The named shopping-list fixture returns the four-item scenario. Fixture image SHA-256 hashes are verified against bundled resources, so renaming an arbitrary image cannot produce recognized OCR.
- Arbitrary images return no extracted items and explicitly say that they were not interpreted. The user manually enters/corrects the result.
- Manual lists use conservative deterministic Hungarian/English token, quantity, unit and category rules. This is not semantic OCR.
- Three different Pepsi fixtures return distinct synthetic receipt purchases. Fixture button and matching image upload share the same deduplication hash.
- Product matching and preference inference run deterministic rules over real persisted evidence. The provider is mocked, but the persistence and learning loop are operational.
- Recommendations never calculate or invent prices. All monetary logic is in `pricing.BasketCalculator` and `shopping.ComparisonService`.

## Replacing providers

1. Implement the same interface and return the same records, including provenance and honest confidence/status.
2. Register the bean conditionally for a new `app.ai-provider` value. Keep the existing mocks for reproducible tests.
3. A real extraction implementation can resolve the input file hash through the authorized storage boundary; do not make uploads publicly accessible. Extend the input record with a server-owned storage handle if streaming bytes is required. No controller, table or frontend change is needed for existing response fields.
4. Validate all untrusted provider output before persistence. Preserve explicit brand/dietary constraints; use unresolved status when requirements cannot be met.
5. Preserve human review before receipt confirmation. Never allow the external model to write purchase evidence directly.
6. Keep price arithmetic outside the provider, enforce timeouts/retries, and add privacy consent and retention design before enabling external personal-data processing.
7. Run the existing contracts, pricing and learning tests, then add provider-specific fixture tests.

The current version intentionally does **not** satisfy real AI execution judging criteria. It supplies replaceable contracts and the working application loop for that next phase.
