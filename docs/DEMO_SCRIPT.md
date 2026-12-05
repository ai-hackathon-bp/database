# Five-minute live demo

Run `docker compose up --build`, open http://localhost:5173, and keep the demo transparency banner visible.

1. **Introduce the promise (20 seconds).** “BasketTwin remembers confirmed shopping choices, then compares the same basket nearby. The AI providers and all prices in this demo are explicitly mocked/synthetic.”
2. **Onboard (20 seconds).** Explore the demo. Explain that this creates an isolated account with two synthetic Coca-Cola receipts. Save the default Budapest location. Historical receipt upload is available but can be skipped.
3. **Capture and review (40 seconds).** Scan the list using the bundled `shopping-list.png` or named demo button. Confirm 2 bottles of cola, 1 L milk, 10 eggs and bread. Point out editable quantity/unit/brand/dietary requirements and the mock OCR warning.
4. **Personalize (30 seconds).** Cola resolves to Coca-Cola because of the stored two-receipt evidence. Open the Twin in another tab if useful; do not claim fabricated purchase statistics.
5. **Compare (50 seconds).** Demo B wins at 3,690 HUF; A is 4,290 and C 3,990. Savings are 600 HUF versus A for the same products and quantities. Demo D’s 1,990 HUF is a partial subtotal and does not win. Green is pricing coverage, not guaranteed shelf availability. Distance is straight-line. The red fixture is explicitly simulated missing stock.
6. **Shop (20 seconds).** Open B’s details. Show package quantities, separate deposits and freshness. Optionally select Pepsi to demonstrate actual recalculation, then restore Coca-Cola before starting the required substitution flow. Start the session and check off an item.
7. **Close the loop (70 seconds).** Upload `pepsi-1.png`, review the Pepsi substitution and confirm. Add and confirm `pepsi-2.png` and `pepsi-3.png`. One observation cannot outweigh the initial two; three can. Uploading the same fixture again is a duplicate.
8. **Prove the result (30 seconds).** Open the Twin: Pepsi Max has three receipt evidence links. Start a new cola list: Pepsi is now recommended. The data is in MariaDB, not browser memory.
9. **Show control (20 seconds).** Demonstrate explicit preference, rejection or reset; explain that account/receipt deletion removes evidence. The source status page distinguishes working logic, mocks and blocked feeds.

For restart proof, use `scripts/verify-persistence.py` with the Compose backend restart. Registered users can sign in again after restart; development in-memory HTTP sessions expire, while all shopping data remains durable.

If tiles fail, switch to list view. If external APIs fail, the fixture scenario still works. Never present synthetic prices as actual current retail offers.
