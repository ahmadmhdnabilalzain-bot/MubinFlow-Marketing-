# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <scratch-dir>`.

## How it was counted, and how far to trust it

- **Turns were counted, not model calls.** Each row's probe was run with
  stand-in seats and the turns of the talk it left were read; one turn by
  a seat is taken as one call. No shared counter sits on the stand-ins.
  For the read-back page and the search change set, a walk filed earlier
  (`closed-loop-p.md`) logged each stand-in call in the same order. The
  other rows were not checked that way, so read them as a ceiling: where
  a turn is a verdict the step already asked for, the true extra is lower.
- "Per round" is 2 by the rule (the maker answers, the opener reads).
  "Most" is three rounds, the manager's ruling and both confirming.
- Compared with main (918e661a94): **not measured**. Main has no talk
  channels and no probes, so nothing there could be run the same way. The
  host's checked read-back page is not on main. In main's search order
  (read, not run) the senior was already asked again after a return, with
  no answer from the maker.
- **Which rows one order passes is a judgement** (from each row's
  purpose, listed in `tools/lib/talk-orders.json`), not a measured order.
  Our whole-order tests stand most seats in and open only three rows.
  The app's own channels (consult, hand-over, reviews, meetings) are
  left out of these totals: an order made by the coded flow does not
  pass them.
- Money is the median recorded call of each model times the calls. Those
  records are whole tool runs with large cached context, not short
  confirmations, so the money is likely high. No talk call has been
  recorded live yet.
- Prices: the asked $4 in and $20 out (half for Sonnet) match
  `tools/lib/usage-prices.json`. **Cached reads differ**: our table has a
  twentieth of the input price (Opus $0.20 a million), not a tenth
  ($0.40). Both are shown below; the totals use the tenth. No price table
  is under `org/`.
