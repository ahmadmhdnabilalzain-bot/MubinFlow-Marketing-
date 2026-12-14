# Playbook: find the queries paid should stop buying

Verified: 2026-12-14 (Google pages re-read: [S18226], [S18227]; Meta
lift study page [S18228]). **Trigger.** A search report shows paid and
organic on the same queries; or the paid bill rises while organic
traffic holds.
**Inputs.** The paid search-terms report, organic query data
(`ranking-report`), allowable CPA from the `budget-allocation`.
**Output.** A list of queries to stop, keep or test, each with the
saving and the assumption behind it, inside the programme section of
the `optimisation-plan` ([programme](seo-paid-programme.md)).

## What the method rests on

Quality Score is a diagnostic and not an auction input [S18226], and
keyword matching decides which queries a term buys, broader types
capturing the narrower ones [S18227]; so the read is by query, with
money on each row. A lift or pause test is the proof that paid adds
anything on a query organic already wins. Meta's API lift study is limited to
accounts
that ask their representative [S18228]; on Google, run a time-boxed
pause with a rollback date.

## Choosing

- Paid and organic both in the top three, ad carries no extra offer:
  pause test with a rollback date.
- A competitor bids on the brand term: keep paid; read the share lost.
- Organic position four or lower: paid is not overlap; leave it.
- Matching widened by Smart Bidding on broad match: read the
  search-terms report first, since broad match reaches queries the
  keyword list never named [S18227].

## Steps

1. **Join the two reports** on the query text, normalised: case,
   spacing, Arabic letter forms. Done when each query has paid cost
   and organic position, or says "none".
2. **Mark overlap:** organic position 1 to 3 and paid clicks above
   zero. These are the candidates.
3. **Exclude what stays:** brand terms with a competitor bidding,
   terms where the ad carries an offer organic cannot, and pages that
   do not exist for the intent.
4. **Price each candidate:** saving = paid cost. Assumption written
   beside it: the share of paid clicks organic would win (state the
   rate and mark it [judgment]). Net saving = cost less the
   assumed lost conversions at allowable CPA.
5. **Choose the test:** a time-boxed pause with a rollback date, run
   by the PPC specialist.
6. **Write the list** with total saving and the assumption, and say
   where the saved money goes
   ([marginal returns](../frameworks/marginal-returns.md)).

## Decision rules

- Never stop a query without a rollback date.
- Do not claim a saving without its assumption beside it.

## Failure modes

- Counting clicks that organic would not win; pausing brand with
  non-brand; no rollback date.

## Effort

One hour a quarter.
