ROLE: WORKER

# FIX-SELF-SERVE: self-serve logo generators are an exception

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Goal

The owner (LEDGER 4wb, 21 Dec): "We dont do self service generators so
exclude". Six logo rival rows describe self-serve generators. Make them
an owner exception, not an open gap, in the gap checker.

## Done when

1. `tools/lib/rival-gaps.mjs` has `EXCEPTIONS_4WB = ['self-serve']`,
   keyed `'4wb'` in the exception check beside 4so, 4ti, 4tj, 4tk and
   4ue. The problem message names 4wb too.
2. In `org/rival-gaps/logo.json` these six rows become
   `"status": "exception"`, with `"exception": {"ledger": "4wb",
   "kind": "self-serve", "why": [...]}`. Keep `unit`, `gap` and
   `theirBest` as they are:
   - `logo.looka.com.experience`, `logo.looka.com.after-sale`
   - `logo.brandmark.io.experience`, `logo.brandmark.io.after-sale`
   - `logo.brandcrowd.com.experience`, `logo.brandcrowd.com.after-sale`
   Check these ids exist; if an id differs, match it by rival and
   aspect and report the real id.
   The why: "We sell a designed service with set change rounds, not a
   self-serve generator or editor (4wb)."
3. A planted test in `tools/rival-gaps.test.mjs`: a 4wb exception
   with a kind other than `self-serve` is refused, and a valid one
   passes.
4. `node tools/rival-gaps-index.mjs` is re-run and its output
   committed.

## Out of scope

The other ten logo rows marked `owner:by-design` (card apps and
studios) stay as they are. No other service file changes.

## Checks

- `node --test tools/rival-gaps.test.mjs tools/rival-gaps-intake.test.mjs`
- `node tools/check-lines.mjs`

## Rules

Lines at most 80 characters. British spelling. Do not weaken a check.

## Branch and report

Branch `claude/fix-self-serve`, from `claude/magical-wright-yhgtbn`.
Push only there; open no pull request. Time limit 30 minutes. Report
to the lead with send_message: the files changed, the six ids and the
test output.
