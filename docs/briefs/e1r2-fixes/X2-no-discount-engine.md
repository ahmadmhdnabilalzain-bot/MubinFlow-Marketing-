ROLE: WORKER

# X2: the proposal engine refuses every discount

Lead: session_01MHFn2pwRS2woUkdnhv1mdf. Do not run the Agent Archive
or Socratic setup hooks. Time limit 60 minutes. Sonnet.

## Goal

The owner's price rule (LEDGER 4ch, 4bh) is the costing analyst's API
cost sheet x 5, in AED, with no discount, floor, fee review or
retention offer. The agents now say so (X1, merged). The engine still
has `packages/engine/src/marketing/proposal-discount.ts`, which grants
a discount down to an owner margin floor. Make it refuse every
discount, and bring the docs and the costing evals in line.

Done when: any call with `discountFils > 0` is refused with a new code
`no-discount` (message: the price is the cost sheet x 5; no discount
is given, offer a smaller package at its own sheet x 5 instead);
`discountFils === 0` returns the price unchanged; bad input is still
refused as today; no caller or export breaks; the docs below no
longer describe a floor that limits a discount.

## Decisions made (do not reopen)

- Keep the module and its exported names, so no import breaks. Keep
  `marketingMarginBps` (a measure). `marketingMaxDiscountFils` returns
  0 always; say why in its comment. `floorBps` stays in the input type
  but is ignored; mark it deprecated in a comment.
- The 45 per cent delivery margin stays only as a measure, never a
  price input.
- Change nothing under `skills/` (per-agent units own those files).

## Files in scope

- packages/engine/src/marketing/proposal-discount.ts
- packages/engine/tests/marketing/proposal.test.ts (discount cases)
- docs/verification/managing-director.md (the "stated both ways"
  finding: record it closed by X1 and X2)
- docs/standards/skill-matrix-costing-analyst.md,
  docs/standards/skill-matrix-managing-director.md (discount lines)
- evals/costing-analyst/questions.md (lines 61 and 101-104: the
  answer becomes "no discount; the engine refuses one")

Out of scope: everything else. If another file must change, stop and
report.

## Checks to run (all must pass)

- `node tools/check-lines.mjs`
- `pnpm -r --if-present typecheck` (or the engine package's own
  typecheck if the full run is too slow)
- the engine tests for marketing: run the engine package's test
  script filtered to tests/marketing (see packages/engine/package.json)
- `node tools/validate-pack.mjs skills/costing-analyst`
- `node tools/validate-pack.mjs skills/managing-director`
- Do not run the full `npm run check`.

## Branch and report

Start from origin/claude/optimistic-curie-ohnre9. Push to
`claude/e1r2-x2` only; open no pull request. British spelling, 80
characters a line. If a tool refuses to write a hand-in file, do not
work around it: give its full text in your final message and say so.
Finish with send_message to session_01MHFn2pwRS2woUkdnhv1mdf: branch,
tip, files changed, each check and its result.
