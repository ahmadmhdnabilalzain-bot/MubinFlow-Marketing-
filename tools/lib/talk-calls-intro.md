# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <scratch-dir>`.

## How it was counted, and how far to trust it

- **Calls are counted on the tools rows and the two host rows.** Every
  probe's model stand-in is wrapped in one counter
  (`tools/talk-probes/calls.mjs`); each answered call is logged between
  the moves of the talk. A call belongs to the turn it came before.
  Calls made while a talk is open count, the maker's rework too. Some
  of that rework happened before there were talks, so a row such as
  `second-read` overstates what the talk itself adds.
- **The app rows are turns, not calls.** Their probes mostly play each
  seat by hand as a task run, so there is no model stand-in to count.
- "Per round" is what followed one "not yet" up to the next. "Most" is
  three rounds, the manager's ruling and both confirming.
- Compared with main (918e661a94): **not measured**. Main has no talk
  channels and no probes, so nothing there could be run the same way. The
  host's checked read-back page is not on main. In main's search order
  (read, not run) the senior was already asked again after a return, with
  no answer from the maker.
- **Which rows one order passes is a judgement** (from each row's
  purpose, listed in `tools/lib/talk-orders.json`), not a measured order.
  The app's own channels are totalled apart.
- Money is the median recorded call of each model times the calls. Those
  records are whole tool runs with large cached context, not short
  confirmations, so the money is likely high. No talk call has been
  recorded live yet.
- Prices are `tools/lib/usage-prices.json`: a cached read is a twentieth
  of the input price.
