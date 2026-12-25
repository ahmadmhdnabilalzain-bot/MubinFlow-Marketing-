# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <new-empty-folder>`.

## What "extra" means here, and how far to trust it

- **Extra is the talk's own calls**: an answer in words, the opener's
  read, the ruling and each side's confirmation. They are told apart from
  the step's own calls (a verdict it already asked for, the maker's
  rework) by the prompt each call carries.
- **Against main (918e661a94) this is measured for two walks only.** The
  other probes need talk code main does not have, so they do not finish
  there. The same scenarios, stand-in calls, main then this branch:
  approval-consult 13 then 16 (extra 3, all three talk calls);
  approval-return 10 then 16 (extra 6, of which 4 are talk calls and 2
  are step calls, so that row's extra is understated). For every other
  row, "today already reworks on a refusal" is a reading of the code, not
  a measurement, and "Extra" may be low by the same kind of amount.
- Calls are counted on the tools rows and the two host rows. App rows are
  turns: their probes mostly play each seat by hand as a task run.
- **Money from a call's own size is a floor.** Input is the prompt the
  flow built for the probe's small made-up order (4 characters to a
  token, no knowledge packs or files a live run may carry, no cache).
  Output is the stand-in's short scripted answer, far shorter than a
  model's. Rows priced from usage records are whole tool runs and are
  likely high. No talk call has been recorded live.
- Prices are `tools/lib/usage-prices.json`.
