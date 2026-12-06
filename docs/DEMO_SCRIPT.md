# Four-minute live operator script + two-minute Q&A
Timing from pitch-12, confident speech synchronized by pitch-13 on 6 December 2026; prepared-account evidence from pitch-09. Spoken text: [PITCH.md](PITCH.md). Scope and evidence: [MOCKS_AND_LIMITATIONS.md](MOCKS_AND_LIMITATIONS.md). This replaces the old synthetic “Demo B saves 600 HUF” stage instructions.

## Ready local accounts
For another machine, first run `node scripts/demo-profiles.mjs` from database and use the generated ACCESS.txt links. See [portable profiles](DEMO_PROFILES.md). The numeric IDs below belong only to the original Windows stage accounts; the portable setup creates its own accounts and does not precompute the three-item map comparison.

Application: http://localhost:5173. Two registered demo accounts were prepared through actual APIs, cloud receipt extraction, review, confirmation and semantic learning. Names explicitly say DEMO and synthetic history. Credentials and browser sessions are private in `database/.tools/pitch-09/`; never commit, project or paste them.

| Account | Confirmed starting evidence | Verified generic cola result | Saved lists | Pending receipt |
|---|---|---|---|---|
| Anna | 3 synthetic receipts | Coca-Cola szénsavas üdítőital 0,33 l dobozos | cola 76; three-item list 77 | 61 |
| Bence | 3 synthetic receipts | Pepsi Cola Zero szénsavas üdítőital 1,5 l édesítőszerekkel | cola 83; three-item list 84 | 69 |

These IDs are only the current Windows database. The source offer for Anna's product was GRoby online, 379 HUF at preparation time; it is not a physical shop quote. Do not hard-code that value into the spoken pitch.

- Run `./.tools/pitch-09/Open-Demo.ps1` from database to open two isolated, signed-in app windows. The launcher preloads Anna's five tabs and Bence's two tabs; it does not confirm receipts. Keep its process running during the demo. This is a private local helper, not a deployed product feature. Manual fallback: open `database/.tools/pitch-09/PRIVATE-DEMO-ACCESS.txt` privately to sign in.
- Use two separate browser profiles/contexts, not ordinary tabs sharing one cookie jar. Sign in before connecting the projector.
- Anna tabs: capture, `/shopping/77/products`, `/shopping/77/results`, `/receipts/61`, `/profile`.
- Bence tab: `/shopping/83/products`. Show the Pepsi brand; Anna's product is Coca-Cola. Do not compare their different pack prices as equivalent savings.
- Profile charts: select **Account data**. **Sample dataset** is illustrative, never traction or real shopper evidence.
- Receipt 61 is deliberately unconfirmed. Keep it for the stage. Confirming it once consumes that live step; refreshes do not create another purchase. Use Bence's pending receipt for an operator rehearsal, then check counts and labels again.
- Keep the receipt image available: `.tools/pitch-09/anna-receipt-4.png`. It clearly says SYNTHETIC DEMO RECEIPT. No need to show a file picker on stage.
- Avoid resets, deleting histories, ingestion refreshes, stack rebuilds and account switching during the presentation.

## Choreography and hard cutoffs

One person narrates; one operates. English speech is in [PITCH.md](PITCH.md). Prepared app pages remain allowed fallbacks, disclosed when used. All times include narration and UI work. Use two isolated authenticated browser contexts; never log accounts in and out on stage.

| Time | Screen and exact action | Proof / narration | Cutoff or fallback |
|---|---|---|---|
| 0:00–0:20 | Anna capture, already signed in; **Type your list instead**. | Opening: the word cola is ambiguous; connect intention and purchases. | Begin on the app, no desktop or slides. |
| 0:20–1:00 | Type `cola, tej, kenyér`; **Review my list** → review → **Continue**. Show **Suggested for your list**. Near the end choose **Find nearby prices**, keep preset Budapest location, set radius 5 km if needed, then **Find the best prices**. | Anna's Coca-Cola and receipt evidence; disclose both synthetic histories and real AI. Milk/bread lack the same personal history. Start comparison before switching windows. | If no suggestions by 0:50, use saved Anna product list 77: “This request is taking longer; I’ll use the result prepared earlier.” Then use its saved map. Never edit a fresh wrong answer to fake success. |
| 1:00–1:25 | Switch to isolated Bence window, saved cola product list 83. Point to Pepsi, then return to Anna. | Same generic cola input, different personal evidence. Say Bence's result was prepared earlier. Anna's fresh comparison can load meanwhile. | This is a personalization contrast, not an equivalent-pack price comparison. If identities/results are wrong, omit the contrast and describe the actual state. |
| 1:25–2:10 | Anna fresh map **Good deals, nearby.** Select one store card's arrow (**View basket at …**); expand **Why this product & price?** on one estimated line. | The actual products, approximate total and estimate explanation; describe the savings goal without claiming measured savings. | If results are absent at 1:30, open saved map for list 77 and say “This is our earlier comparison.” If tiles fail, **List**. No unexplained waiting or scanning many stores. |
| 2:10–2:55 | Anna receipt 61, already scanned/reviewed. Show SYNTHETIC label, check **I reviewed these purchases and reconciliation matches.**, click **Confirm receipt**. Open/reload `/profile`, select **Account data**; point to evidence/count and one association. | This is another example purchase, not a receipt for the three-item basket just created. Confirmation is live only if successful. Count is expected 3→4 on first confirmation; do not announce a change before observing it. Learning may remain queued. | If already confirmed, say so and show saved evidence. If confirmation fails, disclose it and show prior evidence. Do not retry repeatedly or expect a brand switch. Move on at 2:55. |
| 2:55–3:30 | Stay on actual account profile; no sample dataset switch. | Explain the shopper incentive and the clear future direction: an opt-in aggregated-insights service. | No claims of an implemented insights product, paying buyers, unique data, proven retention or Myner integration. |
| 3:30–3:50 | Keep a clear product/profile view. Deliver the three takeaways and closing line. | Preferences → spending decisions → confirmed evidence. | End sentence by 3:50. |
| 3:50–4:00 | Reserve for preceding delays or natural pauses; finish early when possible. | No new feature or speech. | Hard stop at 4:00; Q&A is separate. |

If running 15 seconds late, cut chart exploration, skip the optional “She can weigh cost, location and her preferences together” sentence and shorten business to: “Our commercial direction is an opt-in insights service for brands and retailers. Our focus is measurable shopper value.” Keep synthetic/history, prepared-result and estimated-price disclosures.

Fallback language must describe what actually happened: a saved result is from rehearsal, a failed request is unavailable, an already-confirmed receipt is not a new confirmation. At no point present illustrative analytics or a mock response as fresh inference.


## Measurements from preparation
Actual API calls, not whole human stage timings:
- Anna receipt image calls:0.6–0.8s; product resolution:1.7–3.6s; comparison:20.5s.
- Bence's final Pepsi preparation: image calls 0.9–1.5s; resolution1.8–2.3s; comparison22s. An earlier variant-only account run was superseded and is not the final demo data.
- Both three-item lists:168 estimated-complete baskets,0 fully verified complete baskets. Exact physical quote refresh warnings were returned.
- Both generic-cola results: `CLOUD_AI_PERSONALIZED`, semantic provider `openrouter/deepseek/deepseek-v4.1-flash`.
- Numbers are individual observations, not latency guarantees or a benchmark. Extraction correctness still required review.
- A fresh browser-operated list (80) reached product suggestions in 4.3s and received its comparison after another 5.3s. Both personalised product screens and both pending receipt confirmation forms were checked. Neither pending receipt was consumed by the rehearsal.
- After the requested Pepsi change, fresh browser-entered cola lists 85/86 verified Coca-Cola versus Pepsi with CLOUD_AI_PERSONALIZED for both. Bence's new pending receipt is69; the former receipt 65 was removed with his old synthetic variant history. Anna remains unchanged.
- A separate broad smoke script stopped at unresolved **Coca-Cola Zero**. Do not improvise that explicit query on stage; see limitations.

## Before the slot
1. Run the application health check, confirm Docker is running, and check cloud connectivity with a disposable list. Keep the laptop on power and disable sleep/notifications.
2. Use the actual projector resolution and comfortably readable browser zoom. Rehearse switching two isolated windows; no credentials on screen.
3. Confirm Anna's pending receipt is still REVIEW, profile count 3, preferred product correct; check Bence separately.
4. Save Budapest location/radius before stage; do not wait for browser geolocation or type an address live.
5. Preload map tiles, both results, pending receipt and profile. Pick one visible store detail. Read actual labels; never relabel estimates as live offers.
6. Rehearse twice with a stopwatch. Finish receipt/profile actions by 2:55 and the closing by 3:50, with a 10-second reserve. Automated API/UI checks and word counts are not a spoken four-minute rehearsal. Rehearse a separate two-minute Q&A using JURY_QA.md.
7. Keep the main stage path fixed. The six-item regression list, explicit Zero query, developer dashboard, source crawling and avatar customisation belong outside this slot.
8. Respect code freeze. If something fails late, reduce the claim or use a disclosed saved result; do not rush a broad change.

## Recovery and privacy
The app is locally hosted, but current AI uses OpenRouter and map tiles may need internet. This is not a fully offline demo. Guest/login sessions, credentials and receipt files stay private. Restarting the stack can invalidate sessions: avoid it just before stage. Do not enable mock mode silently. A mock walkthrough must be introduced as a mock and cannot prove live AI.
