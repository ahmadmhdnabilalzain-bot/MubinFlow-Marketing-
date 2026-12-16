# Live run: payment and margin by order (LEDGER 4lt, 4lo, 4la, 4kg)

Run on 16 Dec 2026, no paid call sent. `run.mjs` drives the real
`tools/visual-flow.mjs` on temporary copies, then sends three metered
calls through the real gateway (`tools/lib/usage.mjs`) into the
`usage.jsonl` of an internal job; the network is a local stand-in, so
nothing is bought. `output.txt` is its answer. `faults.mjs` plants
eleven faults one at a time (`faults.txt`): each makes a test fail and
the restored file passes again.

- **Order walked.** Order `acme-site-1`: council, concept, pictures, the
  client's pick, static motion, design. The build is refused unpaid;
  refused when another order (`bolt-site-1`) is paid; starts when
  `acme-site-1` is paid.
- **Metered calls.** Each call carries the order and its kind (models,
  pictures, ...). A second order on the same job is refused unsent. A
  job with no order is recorded with order null: unassigned.
- **Margin.** `tools/order-margin.mjs acme-site-1 --price 5000.00`
  prints price, each cost by kind, total, margin and per cent, and the
  unassigned cost of jobs with no order. Dollars are turned into
  dirhams at the peg (3.6725).

Limits: the engine's `orderPaid` reads a list of orders the host passes
(`order`, `orders`); the host still has to build that list from the
signup book. The operator page (`/operator/orders`) lists the margin of
each signup order from the store's cost entries, which carry `order`
and `kind` only where the caller sets them (the meter takes both). The
metered usage file and the store's cost entries are two records of
cost; nothing yet copies one into the other. One test of the contract
package, `marketing-example-map` (website-concept-pictures), fails on
the base branch too and is unrelated.
