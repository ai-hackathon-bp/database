# Jury Q&A — concise, evidence-based answers
Updated by pitch-12; judge-specific evidence from pitch-09. Professional roles are supported by public sources. Question selection is our strategic hypothesis, not private knowledge of the judges. For exact implementation and current failed checks see [technical truth](MOCKS_AND_LIMITATIONS.md).

## Two-minute stage Q&A — priority answer bank

The jury controls the questions. Plan for about three answers of 20–25 seconds, with time for the questions themselves. The first four below cover the most likely risks; do not deliver them as a second prepared speech. Answer the question first, point to one app screen if useful, then stop. One person handles product/business; another handles technical follow-ups.

**“How much money does it actually save?”**

“We have not measured household savings yet. Today's totals include estimates. We would validate savings using comparable baskets and actual receipts, including travel costs. The working demonstration today is personalized product selection and transparent basket planning.”

**“What does the AI actually do?”**

“It reads lists and receipts, helps match requests to catalog products, and uses confirmed purchase context in later recommendations. Products are checked against the catalog; application code calculates totals. We store personal evidence rather than train a separate foundation model for each shopper.”

**“Who pays, and why is this data valuable?”**

“Our hypothesis is that brands and retailers would pay for aggregated, consent-based insights connecting shopping intentions with actual choices. There is no commercial insights product or revenue yet. We would validate buyer demand alongside repeat use and measurable shopper benefit.”

**“Are you selling personal receipts? Where does the data go?”**

“We have not implemented data monetization. Any future insights product would require a separate, explicit opt-in and suitable safeguards. Users can correct or delete their history. The current demo sends relevant inputs to OpenRouter for AI processing.”

Short follow-ups if asked:

- **“Why do users keep uploading?”** “The incentive we are testing is a more useful next shopping list, with fewer corrections. Repeat use and actual savings still need household validation.”
- **“Does every receipt make it smarter?”** “Only reviewed, confirmed purchases contribute. More evidence can improve context, but we do not promise improvement from every receipt or an instant preference change.”
- **“Why is this different?”** “Our focus is the full loop: a generic list, recommendations based on the shopper's evidence, store basket planning, then confirmed purchases feeding the next list. The Coca-Cola/Pepsi contrast makes that concrete.”
- **“What about forced substitutions?”** “Recorded forced substitutions are excluded from normal habit evidence, so accepting an available alternative does not automatically make it your favourite.”
- **“What is the next milestone?”** “A small consenting household pilot: measure accepted suggestions, correction effort, weekly return, verified price coverage and actual comparable-basket savings.”
- **“Are these real customers?”** “No. The two histories are labelled synthetic examples. Actual cloud inference, purchase confirmation, persistence and personalization processed them.”

The longer judge-specific bank below remains preparation material. Keep future business hypotheses distinct from implemented data sharing, anonymization, consent management, buyer agreements or revenue.

## Jared Schrieber — consumer intelligence and receipt evidence
The event lists Jared as Myner's founder/CEO and InfoScout co-founder. Myner's public positioning includes consumer panels and intelligence. [Event](https://hackathon.startuphungary.io/), [Myner](https://myner.network/)

1. **Why would users repeatedly upload receipts?** The hypothesis is that their next list needs fewer product corrections. We demonstrate the loop but have no retention study. A pilot should measure repeated confirmation and recommendation acceptance.
2. **How do you know a purchase is a preference?** We do not equate one purchase with a permanent preference. Confirmed evidence is counted and weighted for recency; semantic patterns cite actual receipts/products. Users can state or correct preferences. Confidence values are heuristics, not calibrated probabilities.
3. **What about forced substitutions?** Confirmed substitutions and contextual substitutions are excluded from ordinary habit preference evidence. Semantic learning can represent an accepted alternative without redefining the usual choice. Correct reconciliation matters.
4. **What actually changes after confirmation?** Durable purchase events and the Twin version update; a queued worker generates validated semantic patterns. The next match can use that context. Semantic completion is asynchronous, and one receipt need not change the top choice.
5. **How do you protect the shopper?** Records and uploads are owner-scoped; the app offers correction and deletion. Current cloud mode sends relevant text/images/context to OpenRouter. We cannot claim everything stays local or claim a completed compliance audit.
6. **Are these actual customers?** No. Anna and Bence are labelled demo accounts with synthetic receipt histories. Actual catalog matching, model calls, confirmation and persistence processed those examples. No traction or population-level insights are inferred from them.
7. **Is there a Myner partnership?** No. Receipt-derived consumer understanding is conceptually relevant to Myner's public work. We have not integrated with Myner or seen its private roadmap.

## Csongor Biás — useful product and focus
Csongor is Startup Hungary's managing director and an angel investor. [Startup Hungary](https://www.startuphungary.io/about-us)

1. **Who is the first user?** Our proposed starting segment is a household doing a recurring grocery shop and willing to confirm receipts. This is a target hypothesis, not an already validated customer segment.
2. **Why use this alongside existing comparison tools?** The demonstrated combination is generic-list interpretation, personal receipt evidence and store-specific baskets. We do not claim competitors lack AI or personalization without research.
3. **Why will people come back?** Saved product associations can reduce repeated searching. We still need to measure weekly return, correction effort and whether users trust the suggestions enough to act.
4. **What did real users teach you?** We have developer/rehearsal evidence and the team's reported matching problems, not a documented external user study. The next step is observation of consenting households completing real weekly shops.
5. **What would you build next?** Improve verified physical price coverage and evaluate wrong recommendations before adding features. Make uncertainty and corrections easier; measure end-to-end success and latency.
6. **Can this work internationally?** The product identity, intention and receipt architecture is reusable. Each market still needs local data rights, retailer coverage, languages, units and price rules. It is not a one-click proven international rollout.
7. **Why not show every feature?** The short demo proves one understandable loop: list→product→store planning→confirmed receipt→next recommendation. Extra screens obscure whether the core works.

## Gergely Hodicska — correctness and engineering judgement
Gergely is CraftHub's co-founder; the event also lists his Ustream/Bitrise background. [CraftHub](https://crafthub.events/team/), [event](https://hackathon.startuphungary.io/)

1. **How do you stop hallucinated products and prices?** Product matching is constrained to eligible catalog IDs and backend validation. AI interprets language and evidence; deterministic code computes quantities/totals and estimates. This limits fabricated outputs but does not guarantee a semantically correct choice.
2. **How do you decide two listings are identical?** A shared canonical product catalog retains source identities and normalized product/package attributes. Semantic similarity alone must not establish exact identity. Different variants or packs require compatible alternatives, not an unqualified identical-product savings claim.
3. **What happens when prices are missing?** The app distinguishes current evidence, usable historical evidence and explicit planning estimates. The estimate uses eligible same-product references, retailer-balanced median and a shrunk chain factor. No current source evidence means no claim of an observed shelf price.
4. **How many model calls are needed?** It depends on list size, extraction, matching and background learning. Substitution semantic refresh is specifically bounded to at most 2 calls×24 pairs, with versioned caching. That is not a two-call cap for the whole journey.
5. **How do crawlers stop?** Durable source frontiers resume across bounded executions. Defaults cap 150 pages,200 requests and 600 seconds per source execution, with further depth/no-progress guards. Incomplete work stays visibly incomplete; it is not marked fully covered.
6. **What is real and what is mocked here?** Current stage mode uses OpenRouter DeepSeek, real public-source catalog data, actual APIs and MariaDB. The two purchase histories are synthetic; their images say so. Explicit mock buttons and sample analytics exist but are not used as live AI or real-user evidence.
7. **Is learning model training?** No per-user foundation-model fine-tuning is demonstrated. We store and validate user-specific purchase evidence, preferences and model-generated semantic patterns, then supply relevant context during later inference.
8. **What failed today?** The broad smoke stopped at unresolved explicit “Coca-Cola Zero”. Narrow generic-cola personalization worked for both prepared owners. The selected three-item baskets all required estimated prices. We reduced the stage scope and documented both limitations.
9. **What survives a restart?** Purchase evidence and semantic records are in MariaDB, with files in persistent volumes. Sessions may require login again. Persistence was tested in earlier work; this preparation did not rerun a restart test.

## László Czirják — measurable economics and sustainability
László is managing partner at Interactive Venture Partners, with investment experience including fintech, consumer and commerce businesses. [Interactive Venture Partners](https://www.interactivevp.com/en/our-team.php)

1. **How much does an average user save?** We do not know yet. There is no measured average or realized-savings study. Today's baskets are planning estimates, so we cannot honestly attach a verified savings number.
2. **What would count as financial value?** Comparable current baskets for the same quantities and products, including deposits, followed by actual receipt validation and travel cost. Separately measure time spent correcting and planning. Cheaper but different products are a trade-off, not automatically equivalent savings.
3. **Who pays?** The current pitch hypothesis is a future opt-in aggregated-insights product for brands and retailers. Demand, consent safeguards and consumer benefit still need validation; there is no such commercial product or revenue today. Consumer subscription is an alternative to test only if measured benefit exceeds cost. Recommendations must remain useful to the shopper.
4. **What prevents copying?** There is no proven moat today. Potential differentiation is reliable, consented personal evidence and a useful recurring workflow, combined with trustworthy product identity and price coverage. A UI or generic LLM call is easy to copy.
5. **What are the running costs?** Cloud inference and retail-data acquisition/maintenance are the main variables. We recorded individual timings, not production cost per active user. We need request, token, cache and source-maintenance measurements before a margin forecast.
6. **How would you acquire users?** Start with a small consented household pilot, demonstrate trustworthy useful recommendations and measure return usage. There is no proven acquisition channel or customer-acquisition-cost claim yet.
7. **Can it scale?** The current single-demo-user workload is supported. Scaling requires measurement, durable job capacity, source agreements, rate-limit strategy and privacy operations. We have not load-tested a consumer launch.
8. **Do you sell shopping histories?** No such monetization is implemented or proposed as an undisclosed default. The current value proposition is usefulness to the shopper; any future data sharing needs explicit, meaningful consent and suitable safeguards.

## Answers to avoid
- “Every user saves X%”, “all 168 stores have stock”, or “the prices are live” when labels say estimated.
- “The AI knows you” without showing the actual receipt/preference evidence.
- “Three receipts train a new personal model” or “the avatar proves intelligence”.
- “All processing is local”, “we are GDPR certified”, or “Myner will integrate this”.
- “The complete smoke passed”: one broad check failed on the explicit Zero query.
