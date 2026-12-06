# demo-profiles-10 — portable Coca-Cola / Pepsi profiles

Date: 2026-12-06, Europe/Budapest. Owner/integrator: Codex root. Recipient: team members preparing demos and the next coordinating agent. User explicitly requested GitHub publication so every machine can use the profiles.

## Implementation and publication
Database commit: 1ec087fe31a003da075b986e78192b9842ddd0d8, published by fast-forward to origin/main. Local task branch: codex/demo-profiles-10; root coordination uses the same branch name. This also integrates the previously published pitch-09 documentation. Remote main SHA was verified identical immediately after push. Application source images, migrations, frontend/backend/ai-runtime commits remain unchanged from pitch-09/start-08.

Files: database/scripts/demo-profiles.mjs, scripts/demo-profiles.test.mjs, docs/DEMO_PROFILES.md, docs/fixtures/personalized-demo/profiles.json and8 labelled PNG images, fixture README, README/demo-script/context pointers, own task and this handoff. Root contains coordination copies only. No package or lockfile changes.

Run from the database repository after starting the live app: `node scripts/demo-profiles.mjs`. Node22+ is required, with no npm dependencies. Supports an explicit HTTPS URL, localhost HTTP, separate instance names and configurable learning wait. CLI creates/resumes dedicated accounts, resolves the target catalog's product identity, uses real image processing and known synthetic review facts, confirms3 receipts per owner, leaves the fourth unconfirmed, waits for semantic learning and checks actual personalized cola output plus purchase evidence. It never writes a manual favourite, changes an AI result, seeds source prices or resets existing profiles.

Only synthetic images/recipe are shared. Credentials/state/report live under ignored database/.tools/demo-profiles/<instance>-<origin-hash>/. State is atomically saved and setup uses an exclusive lock; Unix files use private modes. No credentials, sessions, API keys, real-user history or DB dump were committed. Every origin and instance has independent state; ongoing purchases do not sync via Git. Do not copy the private state to a different target.

## Verification
- `node --test scripts/demo-profiles.test.mjs`:5/5 passed on Windows Node24. Tests cover wrong-brand/variant/package/source selection, catalog IDs from a different target, missing SKU, URL/path validation, concurrent lock/release, cookie/CSRF handling and redirect/body-secret protection.
- Linux Node22 Alpine container, scripts mounted read-only:5/5 passed. Full live workflow on Linux/macOS was not run; cross-platform core tests ran on Linux, actual cloud workflow ran on Windows.
- `node scripts/demo-profiles.mjs`: actual OpenRouter receipt processing and learning passed for2 new isolated owners;6 confirmed plus2 pending receipts. Anna -> Coca-Cola0.33L, Bence -> Pepsi Cola Zero1.5L, both CLOUD_AI_PERSONALIZED and3 purchase signals, no explicit pinned preference.
- Repeated identical invocation: all report persona fields, receipt IDs, evidence counts and list URLs unchanged; no duplicate accounts/receipts/lists.
- Recovery check deliberately removed one local receipt checkpoint in the newly created portable test state. Rerun recovered the original receipt through image-hash deduplication and preserved all IDs/counts. Original stage users were untouched.
- Local portable instances: cola lists87/88; pending receipts73/77. These IDs are informational only, never seeded elsewhere. Original stage lists76/83 and pending receipts61/69 remain unchanged.
- Script syntax/help and Git whitespace checks passed. Shared fixture manifest contains no email/password/token/userId/productId fields; private files are Git-ignored. Two representative receipt PNGs visually inspected and all originals are generated synthetic templates.

GitHub integration [run47630028201](https://github.com/ai-hackathon-bp/database/actions/runs/47630028201) completed successfully for implementation commit1ec087fe31a003da075b986e78192b9842ddd0d8, including Docker build/start and Playwright E2E. No full local application rebuild was required for the setup tooling/data-only change. The existing CI workflow remains unchanged. The final handoff/task update is documentation-only and skips another identical application CI run.

## Boundaries and next steps
Each machine needs a populated current live catalog with the exact source product name or known barcode and compatible brand/variant/package. Missing eligible products cause an explicit error; refresh data and rerun. No silent alternative brand/SKU or mock fallback. Live AI provider errors preserve confirmed evidence; failed semantic jobs can be retried from the app. A confirmed stage receipt remains confirmed on rerun; an intentionally fresh demo uses a new --instance.

An interrupted process may leave setup.lock. Verify no setup is running before removing only that lock; preserve state.json. Lost local private state causes a new instance on the next run. The list-create API lacks an idempotency key, so a response lost after successful creation can leave an extra list; receipt evidence is protected by image hash. Fixed receipt dates/amounts are synthetic historical examples, never current retail price claims. Map comparisons are intentionally prepared separately through the UI.

Team: pull database main, start the live app, run the one command, then read the generated private ACCESS.txt and use isolated browser profiles. Use locally generated links rather than the historical Windows IDs in pitch notes. No automatic seeding on application startup.

Preserved unrelated backend/HELP.md, root docs/screenshots/, all existing app data/volumes/private env and other project containers. Existing stage accounts and visible stage browser windows were not reset by this task.
