ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-void-verdicts — every judging score so far is invalid (4op)

Branch: `claude/w-void-verdicts`. LEDGER 4op.

## Goal
The owner ruled on 18 Dec: "all previous judging scores are invalid".
No verdict made before the cut may count anywhere: no row "ours", no
pass at a gate, no win, no floor pass. Enforce it in code.

## Decisions (made; do not reopen)
1. `org/verdict-void.json`: `{ "before": "2026-12-18T03:00:00Z",
   "ledger": ["4op"] }`. A verdict counts only if it carries a date at
   or after `before`. An undated verdict does not count.
2. One helper, `tools/lib/verdict-void.mjs` (`verdictCounts(v)`), and a
   contract twin in `packages/contract` (`marketingVerdictCounts`), held
   together by a test, as `tools/lib/visual-floor.mjs` is with its twin.
3. Every place that turns a verdict into a result uses it: the visual
   gate (`MarketingVisualVerdict`, `tools/lib/visual-floor.mjs`), the
   catalogue row movers (`tools/*-rows.mjs`, image-effects
   `live/rows.mjs`, shader `live/update-catalogue.ts`, cursor rows,
   logo rows), `effects-beat` wins, social floor passes, owner-show.
   Find them all: grep for `verdict`, `win`, `pass` in tools/ and
   packages/. List each in the report.
4. Migration: every row in `org/horizonx-catalogue/*.json` resting on a
   pre-cut verdict goes back to a gap with reason prefix
   "not judged (4op):" keeping the old score as history only. Today
   that is about 341 rows with `verdict` (shader 302, texture 24,
   cursor 7, mockup 8) plus any rows moved under another key (mcp
   interface rows, effects wins in `org/effects-verdicts.json`,
   `org/cursor-verdicts.json`, `org/template-verdicts.json`). Touch only
   the ours/gap/verdict fields; other units edit the same files.
5. Set `from` in `org/cd-rubric.json` to the same cut, so no pass
   without the new creative-director rubric survives.
6. Tests that fail when broken: a catalogue row "ours" whose verdict
   is before the cut fails `tools/horizonx-catalogue.test.mjs`; a gate
   pass from an old or undated verdict fails; the twins agree.
   Plant each fault, see it fail, restore.
7. Make no paid model calls (judging is held, 4oj, 4ok).

## Done when
Checks pass; `org/ledger-map/4lc-4mx.json` row 4op is `enforced` with
the tests as evidence and its debt row removed; live run in
`lab/w-void-verdicts/`: run each row mover and the gate for real on
today's tree and file the counts before and after.

## Out of scope
`packages/runner/**`, `tools/lib/judging-hold.mjs`, `skills/**`,
`tools/rival-pictures.test.mjs`, `tools/scenes-3d.test.mjs`.
