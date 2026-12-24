# Quote validity, terms and request-routing pricing

Verified: 2026-12-14

The agency sends no client quote: a price is shown and paid in full.
Use the validity rules for supplier quotes and internal sheets; where
"client quote" is written below, read the internal sheet.

A figure with no end date is an open offer against moving vendor
prices. A change with no price is free work. This file sets the
dates and the change rule so neither happens.

## Validity of a sheet

1. A sheet is valid for the shortest of: 14 days, the
   earliest lapse date of any supplier quote in it, and the next
   dated vendor price change known on the day (for example the
   Gemini cache-write change on 12 January 2027) [S10403].
2. The sheet states the date it was made, the date it lapses and
   the rate-card date it uses ([rate card](
   ../../frameworks/rate-card.md)).
3. After the lapse the sheet is re-read: rates refreshed, quotes
   re-asked, then a new figure. Never re-send a lapsed figure.
4. Vendor prices that moved 10% or more in the validity window are
   reported to the Managing Director before the client pays
   ([tracking](ai-model-pricing-rules.md)).

## New orders

A change is anything outside the signed scope: a post added, a new
language, a re-shot film, a further revision round.

1. Count it as its own sheet from the same rate card and the same
   run counts ([estimate](../../playbooks/estimate-a-package.md)).
2. Price: the owner's fixed price, paid first, before work
   starts (owner, LEDGER 4ch). No discount on a change.
3. State what the change does to the delivery date.
4. A change that replaces scope (drop 2 posts, add a reel) is two
   sheets netted: the dropped sheet is removed at its own price.
5. Rejected outputs the agency causes are not a change: they sit
   in the retry allowance already on the sheet
   ([retries](../../frameworks/retries-and-rejects.md)).

## Worked

Signed: 12 posts. Client adds one 8-second film, on a sheet of
USD 2.79 (8 s x 0.20 x the 1 / 0.9 allowance, 1.78, plus voice 1.01).
The new order is priced by the owner (4qr, 4ml); the sheet shows cost
only. Delivery moves by the film run. Paid first, then run.

## Terms

- Payment before work for changes and for pass-throughs apart.
- Currency, and no VAT charged (the proposal adds none)
  ([client price](../../frameworks/client-price-and-vat.md)).
- Lapse and re-quote text in the client's language
  ([Arabic line](../../frameworks/arabic-client-line.md)).

## Traps

- A validity longer than the shortest supplier quote.
- Treating a client's "small tweak" as free; count it.
- Re-using the old rate card inside a changed quote.

## Choosing

- 14-day validity: fits ordinary packages. A shorter one: fits a
  quote built on a vendor price with a dated change. Longer: only
  where every line is a fixed supplier quote that long.
- Near alternative: price protection for a year. Not chosen; it is
  a discount by another name and the rule refuses it.
