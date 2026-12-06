# Shopping Twin — app-only pitch
Updated 6 December 2026; task pitch-12, using pitch-09 demo evidence. Current stage format: four minutes in English, live application only, followed by two minutes of jury Q&A. Read [operator script](DEMO_SCRIPT.md), [jury Q&A](JURY_QA.md), [self-assessment](JUDGING_ASSESSMENT.md), and [technical truth](MOCKS_AND_LIMITATIONS.md).

## Positioning and proof
**A personal shopping assistant that turns confirmed purchases into better starting points for the next shop.**

Opening: **“When two people write ‘cola’, they may mean different products. Your shopping list should understand that.”**

The strongest moment is the same generic input producing two different brands, backed by two separate accounts' confirmed receipt evidence. The prepared accounts use synthetic histories, actual model calls, and real application persistence. Anna resolves to regular Coca-Cola 0.33 L; Bence resolves to Pepsi Cola Zero 1.5 L. A fresh browser check verified both results from the same typed input, cola. This is a personalization contrast, not a price comparison between different brands or pack sizes.

The financial demonstration is currently **transparent basket planning**, not proven savings. In the 6 December local rehearsal, both three-item lists returned 168 estimated-complete baskets and **zero fully verified complete baskets**. Show an estimated amount and its reliability label; do not subtract two estimates and call the difference money saved. If later evidence supplies two complete current baskets with identical products, packages and deposit treatment, show the displayed difference with that exact baseline, date and source. Do not replace the current script with this claim without rechecking.

The AI demonstration combines receipt extraction, history-backed intention matching, and asynchronous semantic learning. The shopper reviews receipts. Deterministic code computes package quantities, totals and price estimates. The avatar is a short visual introduction to the profile, not evidence that the model works.

Closing: **“Shopping Twin turns your last receipt into a better starting point for your next shop.”**

Three takeaways:
1. An ordinary list can mean different things to different shoppers.
2. Confirmed purchase evidence influences real product recommendations; the shopper can correct them.
3. Nearby basket planning exposes missing evidence and estimated prices instead of treating them as guaranteed offers.

## Why this audience
The official event requires a working live product and disclosure of mocks; its published Sunday schedule lists code freeze at 12:00, demos at 13:00 and awards at 15:00. Respect organizer updates on site. The current four-minute presentation and two-minute Q&A duration comes from the team's latest instruction. [Official event](https://hackathon.startuphungary.io/)

Myner publicly connects consumer panels with business intelligence, while its consumer app offers receipt scanning and rewards. The relevant connection is receipt-derived understanding that returns usefulness to the shopper. This is conceptual alignment, **not an integration, partnership or claim about Myner's private roadmap**. [Myner](https://myner.network/), [consumer app](https://mynerapp.com/)

Jury angles are preparation hypotheses based on public professional roles, not known scoring preferences:
- Jared Schrieber: show purchase evidence becoming a useful recommendation, and explain forced substitutions.
- Csongor Biás: make the weekly problem and the next useful action obvious.
- Gergely Hodicska: show actual behavior first; explain catalog validation and deterministic money calculations briefly.
- László Czirják: distinguish plausible economic usefulness from measured savings and traction.

Prioritize visible list, product, store and receipt behavior. Limit the business hypothesis to 35 seconds. No architecture tour, developer dashboard, market-size slide, registration flow, or long avatar interaction.

## Four-minute spoken script — primary stage version

The seven blocks below contain 400 spoken words. At 120–130 words/minute, narration takes about 3:05–3:20, leaving 40–55 seconds for clicks, pauses and a final 10-second reserve. These are planning calculations, not a timed human rehearsal. Start the comparison before switching to Bence so its network wait overlaps the contrast. Presenter reads only the quoted text; the operator follows [DEMO_SCRIPT.md](DEMO_SCRIPT.md).

**0:00–0:20 — opening; Anna's list screen**

> When I write “cola” on my shopping list, I already know which one I mean. The word alone doesn’t tell an app that.
>
> Shopping Twin connects what you plan to buy with what you actually choose, so your next shop starts with you.

**0:20–1:00 — Anna: live list and product suggestions**

> Let’s start with Anna. I’m entering cola, milk and bread, using the Hungarian words on screen. No brands, no product codes.
>
> Anna’s demo history contains three clearly labelled synthetic receipts, processed through our real AI and learning flow.
>
> Here, “cola” becomes Coca-Cola, based on her confirmed purchases. Milk and bread are suggestions without that same personal history. She can change any suggestion.
>
> That’s our first promise: it knows my preferences.

**1:00–1:25 — Bence's prepared result; Anna's comparison runs in the background**

> Now look at Bence. This result was prepared earlier. The same word, “cola”, gives him Pepsi, based on his different purchase history.
>
> Same request. Different shopper. Different recommendation.
>
> The useful part is simple: I shouldn’t have to explain my usual choices every time I shop.

**1:25–2:10 — Anna's map and one basket detail**

> Next: help me spend better.
>
> We turn Anna’s list into baskets at nearby shops. She can inspect the products and compare the estimated cost before deciding where to go.
>
> A cheaper basket only helps if it contains products she actually wants.
>
> These totals include clearly marked estimates because store price coverage is incomplete. They are planning figures, not guaranteed shelf prices or measured savings.
>
> The goal is to help shoppers save money while keeping their preferences in the decision.

**2:10–2:55 — reviewed receipt, live confirmation, then Account data**

> After shopping, the receipt gives the Twin more evidence.
>
> Here is another synthetic receipt example, scanned earlier. I review it and confirm it now. Confirmation saves the purchase; learning continues in the background.
>
> In Anna’s profile, we can inspect her purchase evidence and product associations. She can correct preferences or remove history.
>
> That’s the loop: useful recommendations give people a reason to return; confirmed purchases give the Twin more context for the next recommendation.

**2:55–3:30 — business hypothesis, keep the actual profile visible**

> There is also a business opportunity in connecting shopping intentions with actual choices.
>
> Our hypothesis is that brands and retailers would pay for aggregated, consent-based insights into those decisions. That product and its demand still need validation.
>
> The shopper’s benefit comes first. Our next test is whether households accept more recommendations, return regularly, and achieve measurable savings.

**3:30–3:50 — close; 3:50–4:00 reserved**

> It knows my preferences. It helps me spend better. It learns from what I confirm.
>
> Shopping Twin turns your last receipt into a better starting point for your next shop.
>
> Thank you.

## Three-minute shortened version — only if the slot changes
Historical shortened alternative, about 270 words; it is not the current stage schedule. The current operator script follows the four-minute version above.

**0:00–0:15 — capture**
“When two people write ‘cola’, they may mean different products. Your shopping list should understand that. Shopping Twin uses confirmed purchases to help turn an ordinary list into a personal shopping plan.”

**0:15–0:45 — list review and product suggestions**
“I’m entering cola, milk and bread. These are Hungarian grocery terms, but I haven’t specified brands. This demo account has three clearly labelled synthetic receipt examples. The model calls and saved learning are real. For Anna, cola becomes this Coca-Cola. Milk and bread are suggestions; they do not have the same purchase evidence.”

**0:45–1:15 — nearby results and one basket**
“Now we compare how nearby shops could fulfil the list. Each shop gets its own basket, with compatible alternatives where available. Here, prices are marked as estimates. They support planning, but they are not guaranteed shelf prices or proof of savings. We keep that uncertainty visible.”

**1:15–1:35 — second account's product result**
“Here is a second account with different confirmed examples. The same word, cola, selects Pepsi. Anna gets Coca-Cola; Bence gets Pepsi. This second result was prepared before the presentation. The input is the same; the purchase evidence belongs to a different shopper.”

**1:35–2:10 — receipt review and live confirmation**
“After shopping, a receipt closes the loop. I scanned this synthetic example earlier; I’m reviewing and confirming it now. Confirmation saves purchase evidence. A forced substitution is not automatically treated as a favourite. Semantic learning continues in the background.”

**2:10–2:40 — profile, Account data**
“Here is the saved receipt count and the product association behind the recommendation. These are this demo account’s records, not the illustrative sample charts. The shopper can correct preferences or remove history. AI interprets the evidence; application code calculates the money.”

**2:40–3:00 — close, with buffer**
“Shopping Twin turns your last receipt into a better starting point for your next shop.”

## Sixty-second contingency
Use only after an organizer shortens the slot or a clear runtime failure; it is not equivalent to a full live end-to-end proof.

**0:00–0:15, prepared product results:** “When two people write ‘cola’, they may mean different products. Shopping Twin uses confirmed purchase evidence to suggest what each shopper means. These two demo accounts have synthetic histories; the recommendations came from real model calls.”

**0:15–0:30, prepared store result:** “From a simple list, we build nearby store baskets. Missing prices are explicitly estimated. These numbers support planning; we do not claim verified savings.”

**0:30–0:50, pending receipt and profile:** “A reviewed receipt becomes saved evidence for the next recommendation. Here I confirm one example. The account records update, while semantic learning runs in the background. Preferences remain editable.”

**0:50–1:00:** “Shopping Twin turns your last receipt into a better starting point for your next shop.”

If a service failed, precede this with: “The live request is unavailable. These are saved results from our earlier rehearsal.” Do not imply that replayed results were generated live.

## Five-minute rehearsal / extended version
Independent five-minute rehearsal alternative, only if explicitly granted more time. The current stage slot remains four minutes plus two minutes Q&A.

**0:00–0:40, capture and review:** “When two people write ‘cola’, they may mean different products. Shopping Twin starts with that everyday ambiguity. I enter cola, milk and bread, then review the interpreted items before asking for products. The user can correct the list instead of accepting an opaque answer.”

**0:40–1:20, products:** “Anna’s confirmed demo receipts point to this regular Coca-Cola. The generic cola request resolves to that product. Milk and bread have less personal evidence, so those results are suggestions. The model chooses from eligible catalog products; it does not invent an item identifier or its price. These histories are synthetic examples processed through the real system.”

**1:20–2:10, comparison and basket detail:** “Each nearby store receives a basket for the same shopping needs. Look at the actual products, quantities and reliability labels before comparing totals. These baskets contain estimates because physical-store price coverage is incomplete. An online listing does not prove a nearby shop sells the item at that price. The estimates are deterministic calculations from existing eligible price evidence. They are never presented as observed shelf prices. We have not measured an average household saving.”

**2:10–2:45, second profile:** “The same cola request in Bence’s account resolves to Pepsi Cola Zero. Anna gets Coca-Cola; Bence gets Pepsi. This result was prepared earlier. Its evidence is separate from Anna’s. We are demonstrating a difference in recorded purchasing history, not claiming to infer someone’s personality or health.”

**2:45–3:35, receipt review:** “This image was scanned before the presentation. It is labelled synthetic. The review step lets us correct products and amounts, and confirmation adds durable purchase evidence. Uploading alone is not consent to treat an OCR guess as a confirmed preference. Forced substitutions are excluded from normal habit evidence, so buying the only available alternative should not silently redefine your favourite.”

**3:35–4:20, profile with Account data:** “The confirmed receipt count changes. The model worker then updates structured shopping associations asynchronously. We do not promise an instant favourite switch from one receipt. Here we can inspect evidence, change a preference, or remove history. The avatar is a visual representation of the profile; the receipt and product records are the evidence.”

**4:20–5:00, same product/profile screen:** “The next validation step is a small consenting household pilot: measure whether suggestions are accepted, how much correction is needed, and whether comparable current baskets actually reduce spend after travel costs. We have no user-retention or realized-savings claim today. What we have is the functioning list, recommendation, planning and confirmation loop. Shopping Twin turns your last receipt into a better starting point for your next shop.”
