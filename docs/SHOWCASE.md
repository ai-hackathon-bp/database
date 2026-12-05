# Showcase operator notes

Digital Twin statistics are available at `/profile` and `/twin`. The metric strip always uses this account's confirmed history. **Account data** charts use retained purchase/preference evidence; **Sample dataset** is labeled illustrative and does not write preferences. The graph layout is conceptual. No accuracy or population-wide market metrics are claimed.

Demo sequence: paste an image or enter a list → review quantities → accept/change product suggestions → compare nearby stores → inspect a basket → finish shopping → upload/review/confirm a receipt → open the profile to inspect learned signals. Keep estimated prices and unconfirmed availability labels visible; planning coverage is not verified stock.

From frontend, with the local live stack running:
- `BASE_URL=http://localhost:5173 node scripts/verify-showcase-capture.mjs`
- `BASE_URL=http://localhost:5173 node scripts/verify-recommendations.mjs`
- `BASE_URL=http://localhost:5173 AI_PROVIDER=openrouter node scripts/verify-shopping-twin.mjs`
- `BASE_URL=http://localhost:5173 BASKETTWIN_ENV_FILE=../database/.env node scripts/verify-catalog-maintenance.mjs`

In PowerShell set each environment variable with `$env:BASE_URL='http://localhost:5173'` before running the node command. The first three scripts delete their disposable guests afterward. Receipt images in the learning smoke are labeled synthetic; provider calls and catalog prices are real. Catalog maintenance verification only previews, never applies merges. Restart testing is opt-in: set RESTART_BACKEND=1, BACKEND_CONTAINER and BACKEND_HEALTH_URL to the intended local deployment.

Before presenting remotely, verify the public URL independently of localhost. On 2026-12-05 the public URL returned HTTP530 / Cloudflare1033 during this audit. Cloudflare identifies1033 as no healthy tunnel connector: keep the Windows laptop awake, Docker services healthy and the configured cloudflared connector connected. A Git pull/rebuild cannot restore a stopped tunnel by itself. See [Cloudflare's diagnosis](https://developers.cloudflare.com/tunnel/troubleshooting/).

BasketTwin-Deploy on the Windows host watches four main branches and private database/.env; no special migration/reset or local model download is needed for this release. Keep private env, named volumes and receipts. This release adds no schema migration. Preview job status is process-local and resets on backend restart; committed merge history remains in MariaDB.
