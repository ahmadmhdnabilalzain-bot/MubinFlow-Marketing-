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

# Unit: w-app-design-7 (app home, round 7: length and variety)

## Why
Round 6 (`claude/w-app-design-6`, 8b0d80a6f) scored home 390 at 5.22
and 4.88, below round 5's 5.78; the references sit near 8. Its own
reading: ours shows 3 pictures in the scroll set against 9 to 12 per
reference, and every pass that shortened or plained the page lost
layout and imagery. LEDGER 4nt: nothing visual below the references
reaches the owner or a client. 4of: Claude judging has no money cap;
spend is metered and reported. 4og: every picture must show the
business named in the copy beside it.

## Start
Branch from `origin/claude/w-app-design-6` and merge
`origin/claude/keen-hawking-l3f8cw` into it; resolve. Read
`lab/w-app-design-6/plan.md`, `live-run.md`, the verdicts in
`lab/w-app-design-6/floor/` and `lab/w-judge-scroll/README.md`. Pull
the references as round 6 did (its `.sha256` lists).

## Goal and done-when
1. Write `lab/w-app-design-7/plan.md`: the home as a long, varied
   scroll: one full screen each for the piece, the figures, the plan,
   the set-up steps and the last order, each with its own picture and
   its own layout (no two bands alike). Name the reference band each
   one answers.
2. Build it in `apps/web` through tokens and components, inside the
   fixed logo and palette (4if; `app-brand.test.ts` green). Pictures:
   our own, through `tools/app-art.mjs` (metered), never a rival's;
   picture spend cap USD 3. Each picture is made from the demo
   client's brief and tagged with that business; run
   `tools/lib/picture-fit.mjs` on every picture with the copy beside
   it, and replace any that the check says does not fit (4og).
3. Judge home 390 with the scroll set against the app references,
   Opus seat, `--runs 3`, median reported, per-aspect scores. Up to
   four home attempts; each must change the page boldly (a change
   that moves the median less than 0.5 is dropped or pushed further).
   Plan 390 and figures 1440 are judged only once home is at or above
   7.0. No money cap on the Claude judge (4of); record spend after
   every paid call in `lab/w-app-design-7/live-run.md`.
4. Side-by-side sheets per judged screen (ours beside the 3 closest
   references), pushed private (4mg, 4nx), `.sha256` committed; our
   own shots in `lab/w-app-design-7/after/` (JPEG).
5. English and Arabic (RTL, MSA), light and dark, phone 390 and
   desktop 1440 for each changed screen. Behaviour tests pass.

## Out of scope
Prices, the marketing site, payment, new functions, the judge.
Do not change the 4ei look approval record: the test
`4ei: the look of the app is the one the owner has seen` is expected
to fail on this branch; the lead shows the owner the look only once
it is at or above the references.

## Report
Send the lead (session that started you): commit, medians per
attempt with per-aspect scores, spend (judging and pictures), the
picture-fit results, and the next change you would make if below.

Branch: `claude/w-app-design-7`.
