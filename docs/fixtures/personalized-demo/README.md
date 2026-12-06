# Synthetic demo receipt fixtures

These eight images were generated for Shopping Twin's demonstration. They contain no real customer, credential, payment account or purchase history. Every image visibly states that it is synthetic and not a real purchase.

profiles.json is an allowlisted scenario recipe: two names, product identity selectors, synthetic dates/amounts and confirmation flags. It deliberately contains no database IDs, login email/password, API key, browser session or production database dump.

Use the [portable setup guide](../../DEMO_PROFILES.md) and scripts/demo-profiles.mjs. Three images per persona become confirmed history; the fourth remains ready for the live confirmation step. Current catalog prices are independent of these fixed synthetic historical receipt amounts.
