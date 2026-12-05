# ADR-0003: Priced recommendations and versioned personal learning

Date: 2026-12-05. Status: accepted. Owner: shopping-twin-02 integrator.

## Decision

Use a single SQL eligibility view for positive, current, identified HUF offers with source-specific freshness. Preserve catalog identity quarantine and historical receipts; do not activate unpriced products. Keep chain/online/promotion scope visible and separate from physical shop basket quotes. Match at most 10–30 eligible candidates with owner/version/price-aware caching and backend ID/constraint/evidence validation.

Receipt confirmation commits deterministic purchase evidence and a durable versioned learning job atomically. DeepSeek proposes structured semantic patterns outside the transaction. Store only owner-validated evidence and discard obsolete responses after reset/edit/deletion. Substitutions remain observations, not habitual-product evidence. Confirmed receipt correction explicitly withdraws evidence until reconfirmation.

Bound each crawl execution while keeping a durable frontier, source lease, stop reasons and current good prices. New executions retry failed pages; completed pages stay completed. Use lazy Three.js/R3F on /profile with an original procedural avatar and accessible non-WebGL fallback.

## Alternatives and consequences

A price_eligible flag alone can become stale, so it is only a maintained snapshot. Synchronous semantic learning inside receipt confirmation would hold locks across network calls; asynchronous jobs preserve receipts during provider failure and require visible pending/failed state. A single unbounded crawl risks repeated HTTP traffic and blocked workers; bounded runs may need manual or scheduled continuation before full coverage. An external avatar service introduces asset/privacy dependencies; the native procedural model avoids these, with a documented optional locally hosted licensed GLB.

Use the team-supplied OpenRouter endpoint/model instead of guessing from the display name. No hidden mock fallback. The cloud deployment is not local-only; optional Ollama remains supported. V15 is applied and immutable; future schema changes begin at V16.
