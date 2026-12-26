# Live run: no price is cost times a number (LEDGER 4ml)

Run on 2026-12-17 (LEDGER 4kg). Script: `live-run.ts` beside this file.
Command, from `packages/runner`:

`PT_REPLAY=<first-run events> node --import tsx ../../lab/w-price-truth/live-run.ts <out>`

The real project manager and the real account manager (Claude Sonnet 5.5,
no Opus, no Gemini) take one realistic case through the real tool host:
a salon (fictional) that buys a website, a logo with full identity and
social package 1. Then the coded quote and the coded order flow price it.

## What the agents did

1. **Project Manager, live** (`live/1-project-manager-first-run-events.json`):
   20 turns, USD 0.4392. It read its template and `price-rule.md`, costed
   the three items on the rate card, and wrote a cost-model that the tool
   host's shape check accepted after several corrections. The store refused
   it ("fails its schema at key") because this harness gave the step no
   key (a cost model is kept per event); that is the harness, not the
   rule. The agent's own last submit was then sent again, unchanged, to
   the real host with the step's key: **accepted** (`in-review`). The
   host's price check passed because each item sells at the owner's
   fixed price:

   | item | price AED | our cost AED | cost over half the price |
   |---|---|---|---|
   | website | 2,000.00 | 517.82 | no |
   | logo-identity | 1,500.00 | 580.14 | no |
   | social-package-1 | 5,000.00 | 2,177.89 | no |
   | total | 8,500.00 | 3,275.85 (margin 5,224.15) | |

   The document is `live/cost-model-from-the-real-agent.json`. No line
   carries a multiplier; the price is the sum of the table prices.
2. **Project Manager, asked for an unpriced item** (`live/2-unpriced-probe-events.json`):
   17 turns, USD 0.1994. The host answered one attempt with
   `not-ready: the cost model sells Social package 1: Social package 1:
   no price: the owner sets it.` (the agent had named the item by words,
   not by its id). The agent corrected it, and left the 200 printed
   flyers at their cost with "no price, the owner sets it", inventing
   none. This run also met the harness's missing step key.
3. **Account manager, live** (`live/3-account-manager-events.json`): 5
   turns, USD 0.1540. It read the signed cost-model and wrote the
   client's quote as plain words: website AED 2,000, logo AED 1,500,
   social package 1 AED 5,000 a month, total for the first month AED
   8,500, no VAT, nothing about cost, margin or a multiplier. It
   submitted nothing, as asked.

## The coded parts (same run, `live/run-2-account-manager-and-coded-flow.log`)

- The engine's quote of the salon: fixed prices 2,000 + 1,500 + 5,000 =
  AED 8,500.00 (`totalFils` 850000), cost AED 3,275.85 (`costFils`
  327585), margin AED 5,224.15, no line flagged.
- `poster-print` is refused `no-price`: "poster-print: no price: the owner
  sets it."
- A change order with no price is refused `no-price`.
- The service-order flow estimates the website at AED 2000.00 and the logo
  at AED 1500.00; a company profile is refused: "profile: no price: the
  owner sets it."

## Cost

The SDK's own figures: 0.4392 + 0.1994 + 0.1540 = **USD 0.7926**, plus one
run stopped part way (before its first answer, under USD 0.05) when a
harness fault showed. The cap was USD 1. Claude calls made through the
SDK are not metered by `tools/lib/usage.mjs`; the cap was held by the
script (`PT_PRIOR`, `PT_RUN_CAP`).

## What is left (for the lead)

- **Per-kind piece prices.** Budget-to-pieces sizing (`marketingPlanSizing`)
  and tier piece prices need the owner's price of each kind of piece
  (`ownerPriceFils`). The hosts supply none, so sizing says "not
  available: no price: the owner sets it", the calendar cap is not
  enforced, and a recommendation tier that names pieces is refused. Until
  the owner sets those prices, or sizing moves to package counts, an
  `agency-recommendation` with social pieces cannot pass the host. This
  run therefore had the account manager write the quote in words, not
  as a recommendation.
- Top-up pieces are now priced by table item (`{ id, item }`); an item
  outside the table is refused `no-price`.
- The change-order price is the operator's (`priceFils`); a client owner
  can no longer quote it.
- `job-change-order.ts` (w-adjust-guide) was not touched; it should pass
  the owner's price to `marketingChangeOrderPrice`.
