ROLE: WORKER

Standards: docs/standards/judge-standards.md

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

# Unit: w-cd-judge (the judge acts as a creative director)

## Why
LEDGER 4oh. Today the floor judges score look aspects only (colour,
layout, imagery, type, motion, clarity, usability, aesthetics,
originality) against the references. They never ask whether the
headline lands in three seconds, whether the page tells a story, or
whether the copy is empty. The owner wants the judge to cover every
aspect a creative director would.

## Read first
`packages/contract/src/marketing-floor-aspects.ts`,
`marketing-floor-all.ts`, `tools/floor-all.mjs`,
`tools/floor-social.mjs`, `tools/lib/floor-*.mjs`, the picture-fit
check from 4og (on `claude/w-social-templates` if not yet on this
branch; do not duplicate it), `tools/effects-beat.mjs`.

## Goal and done-when
1. New aspects in the contract, each with a definition the judge
   prompt quotes: hook and big idea; narrative arc (hook, problem,
   solution, proof, action; benefit over feature); brand
   distinctiveness and art direction (recognisable without the logo);
   copy punch and voice; proof and risk reversal; editorial restraint
   (one focal point per viewport). Weights 25/20/20/15/10/10 out of
   100. Deductions: template look -15, buzzword headline -10, more
   than three focal points above the fold -10, passive call to action
   -5.
2. Which kinds carry which aspects, as data in the contract: website
   pages, ads and social posts carry all; app screens carry all but
   narrative arc and proof (weights rescaled); background effects
   carry none of the copy aspects. Not applicable is never zero.
3. Code counts the countable faults, in English and Arabic (MSA):
   a buzzword list (innovative, seamless, empower, cutting-edge,
   leverage, synergy, and their Arabic equivalents), headline words
   (fail at 8 or more), passive call-to-action labels (Learn more,
   Submit, Click here, and Arabic equivalents), focal points above the
   fold from the capture's layout data. The judge's own reading of
   these is not used.
4. Proof: a claim scores only when it is true and sourced in the
   piece's brief; with no real result the aspect is not applicable.
   A number not in the brief is a fail (no invented results).
5. Every verdict file holds: a critique per aspect naming the visual
   and copy elements seen, the score math with each deduction, and
   three creative-director notes (concept, copy, art direction).
6. A piece passes only when it beats the references per aspect (4nt,
   unchanged) and its rubric score is 80 or more after deductions,
   and picture fit (4og) holds.
7. Tests: each rule above has a test, with planted faults seen to
   fail. A rule row for 4oh in `org/ledger-map/4lc-4mx.json` moves to
   `enforced` with the tests as evidence; remove its debt row.
8. Live run (4kg): judge two real pieces with the new judge (one
   social post from `lab/claude-w-social-templates` or the social
   template branch, one website page of our own site), Opus seat,
   `--runs 3`. File the verdicts and spend in
   `lab/w-cd-judge/live-run.md`. No money cap on Claude judging (4of).
9. List every past pass (org/visual-evidence.json, floor verdict
   files) that must be judged again in
   `lab/w-cd-judge/rejudge.md`; do not re-judge them in this unit.

## Out of scope
Changing any design, the effects-beat pair judge's look aspects,
prices, payment.

## Report
Send the lead: commit, tests and planted faults, live-run scores
with the CD notes, spend, and the re-judge list size.

Branch: `claude/w-cd-judge`.
