# Join: where two shares combined and a number changed

## Arabic gate, most calls for one text: 42 became 37

`packages/arabic-gate/tests/talk-limits.test.ts`: total 42 to 37, ruler
10 to 9, receipts 20 to 18. The other four maxima did not move.

Cause: a verdict on a talk whose ruling still waits to be acted on now
goes to that talk (`marketingTalkVerdict` in
`packages/engine/src/marketing/talk-verdict.ts`) and opens no new one.
The gate meets this in one place only: a ruling given during the run
lifts one reader, and the same unchanged text is read again while the
other reader's ruling still waits for the writer. That reader's repeated
faults used to open a second dispute, with its own rulings and receipts,
over a matter already ruled and confirmed. The faults and the ruling
still go to the writer with the next rewrite.

So a needless call is gone and no confirmation is skipped:

- with only that line switched off, 40,000 scripted runs reach the old
  maxima (48 calls, 12 rulings); with it, 41 and 9;
- in 40,000 scripted runs, no approved text ends with a talk not
  confirmed or a ruling not acted on, with the line or without it;
- runs held with a talk not confirmed: 2,298 before, 2,180 now.

All figures are from scripted seats; no model was called.
