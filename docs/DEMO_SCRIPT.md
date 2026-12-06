# Three-minute live operator script
Task pitch-09, 6 December 2026. Spoken text: [PITCH.md](PITCH.md). Scope and evidence: [MOCKS_AND_LIMITATIONS.md](MOCKS_AND_LIMITATIONS.md). This replaces the old synthetic “Demo B saves 600 HUF” stage instructions.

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
One person narrates; one operates. The backup tabs are real persisted app results. Label their use honestly. The time windows include narration and waiting, not just clicking.

| Time | Screen and action | Expected result / narration | Criterion made visible | Failure and honest fallback |
|---|---|---|---|---|
| 0:00–0:15 | Anna capture; **Type your list instead**; type `cola, tej, kenyér`; **Review my list**. | Three everyday intentions; speak opening. The interface is English; explain the Hungarian terms once. | UX, value | If extraction is still pending at 0:25: “This request is taking longer; I’ll use the list prepared earlier.” Open saved list 77. |
| 0:15–0:45 | Review items; **Continue**; product suggestions. Point to cola and evidence badge. | Anna's learned cola, plus milk/bread suggestions. Say histories are synthetic and inference real. | AI, real vs fake | If fresh recommendation differs, do not assert the scripted product. Read it accurately and use saved result with disclosure. Do not silently edit the answer to fake personalization. |
| 0:45–1:15 | **Find nearby prices** → preferences → **Find the best prices**; the store card's arrow button (**View basket at …**), then expand **Why this product & price?** on one estimated line. Use Budapest centre/radius 5 km (new lists default to 3 km; set the slider). | Store-specific planning baskets; highlight estimated price/assortment uncertainty and product lines. | Value, judgement, UX | Comparison took 20.5s for Anna during prep. At 1:05 without results use saved map 77, say it is an earlier comparison. If tiles fail use list; if details are slow point to a visible reliability label. No invented savings. |
| 1:15–1:35 | Switch to isolated Bence window, saved cola product 83, then back. | Same input: Anna gets Coca-Cola, Bence gets Pepsi from different confirmed evidence. Say the second result was prepared earlier. | AI, originality | Check window identity before stage; if account mix-up occurs omit contrast instead of attributing wrong evidence. |
| 1:35–2:10 | Anna receipt 61, already scanned/reviewed. Show label and product, check **I reviewed these purchases and reconciliation matches.**, click **Confirm receipt**. | Confirmation succeeds once and saves evidence. Explicitly say scan was earlier and this confirmation is live. | Real vs fake, AI, judgement | If conflict/already confirmed, display current saved receipt and say it was already confirmed; do not claim a new count change. If service fails, show prior confirmed evidence and disclose failure. |
| 2:10–2:40 | Anna `/profile`; reload if needed; Account data; show count and product association. | Expected receipt count 3→4 only after successful first confirmation. Existing association remains valid; semantic job can still be pending. | AI, user control | Show queued/running honestly. Do not wait for or claim an instant brand flip. Show existing evidence if semantic refresh is slow. |
| 2:40–3:00 | Stay on product/profile and close. | One sentence takeaway; stop by 3:00. | Value, clarity | Cut chart exploration and avatar interaction first. Never cut the synthetic/estimated disclosures. |

If unable to finish the central path live, state exactly which actions were live and which came from rehearsal. A saved-result fallback reduces the strength of the live proof; it does not turn a failed request into a pass.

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
6. Rehearse twice with a stopwatch. Aim to finish actions by 2:40. Automated API/UI checks are not a spoken three-minute rehearsal.
7. Keep the main stage path fixed. The six-item regression list, explicit Zero query, developer dashboard, source crawling and avatar customisation belong outside this slot.
8. Respect code freeze. If something fails late, reduce the claim or use a disclosed saved result; do not rush a broad change.

## Recovery and privacy
The app is locally hosted, but current AI uses OpenRouter and map tiles may need internet. This is not a fully offline demo. Guest/login sessions, credentials and receipt files stay private. Restarting the stack can invalidate sessions: avoid it just before stage. Do not enable mock mode silently. A mock walkthrough must be introduced as a mock and cannot prove live AI.
