# AI integration contracts

Supported modes: `AI_PROVIDER=mock` for deterministic tests and `AI_PROVIDER=ollama` for local Qwen3-VL image transcription and bounded product matching. Use the README local-AI startup scripts. No cloud API key is needed. Unsupported providers fail startup.

Every provider is a constructor-injected Java interface under `com.baskettwin.ai.contract`. Typed inputs and outputs are nested Java records in `ai.dto.AiModels`. Mock implementations use `@ConditionalOnProperty(name="app.ai-provider",havingValue="mock")`.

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
3. Read image bytes via `UploadStorage.read(userId, fileId)` after owner checks. Never resolve a hash without its owner. Do not expose private uploads publicly. ExtractionInput carries private bytes and redacts its string representation.
4. Validate all untrusted provider output before persistence. Preserve explicit brand/dietary constraints; use unresolved status when requirements cannot be met.
5. Preserve human review before receipt confirmation. Never allow the external model to write purchase evidence directly.
6. Keep price arithmetic outside the provider, enforce timeouts/retries, and add privacy consent and retention design before enabling external personal-data processing.
7. Run the existing contracts, pricing and learning tests, then add provider-specific fixture tests.

## Local Ollama mode

Uploaded images always invoke actual inference, including old fixture images. Only explicit demo buttons bypass the model and retain mocked=true. Manual text uses named rules, mocked=false. Preference inference and recommendations are deterministic rules over confirmed data, not additional LLM agents.

The runtime receives bounded JPEG pixels with metadata removed, strict JSON schemas and no tools. Backend checks output types, quantity/price bounds, dates, currency and supplied candidate IDs. No AI-generated catalog IDs or prices enter basket arithmetic. Receipt product matching remains a human catalog choice before learning. Shopping matching preserves explicit choices and evidence, then uses local inference among compatible candidates with the original item description and requested quantity.

One inference at a time; overload returns 429. Unavailable runtime returns 503; incomplete or invalid output returns 502; unsupported receipt currency returns 422. Manual input remains available. Image inference timeout: 180 seconds; each catalog selection: 15 seconds; total resolve bounded around 170 seconds. Browser/proxy allow 200/195 seconds. No automatic cloud or mock fallback.

V6 persists list extraction provider/mocked/warning so provenance survives refresh. Receipt provenance was already persisted. The model can misread small text, handwriting, dates, deposits and discounts. Long receipts may exceed the 50-line/1800-output-token budget and need cropping or manual entry. Confidence is heuristic, not calibrated probability.

Provider contract tests use a local HTTP stub without a model download. Run actual inference with `node scripts/verify-local-ai.mjs` from frontend against the AI-enabled stack. This generates new synthetic Hungarian list/receipt images and checks output/provider, timings, product matching, comparison and receipt deduplication.
