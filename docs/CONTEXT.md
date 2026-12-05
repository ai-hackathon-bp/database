# Database and integration context

2026-12-05: this repository is the BasketTwin deployment/documentation entry point for the three sibling repositories. `compose.yaml` starts the completed app; backend Flyway owns the schema. Original bootstrap records and the unused historical baseline remain preserved. See [the publishing task](tasks/2026-12-05-baskettwin-publish.md) and README.

2026-12-05 local-ai-01: actual local Ollama integration; ai-runtime is the fourth sibling repo. Read the local-ai-01 task and latest handoff; canonical setup is database/README.md and contracts database/docs/AI_INTEGRATION.md.

Final local-ai-01 state: implemented, published to main, deployed and verified on Windows NVIDIA. See docs/handoffs/2026-12-05-local-ai-01-0729.md for exact commits, tests, timings, startup, limitations and next owner.

2026-12-05 live-data-01: real GVH shop/catalog/price ingestion, official retailer listings and leaflet discovery, daily refresh and admin developer tools, plus clipboard image upload. Read [the handoff](handoffs/2026-12-05-live-data-01.md) and database/docs/LIVE_DATA.md. Four upstream repositories were pulled; ai-runtime needs no changes.
