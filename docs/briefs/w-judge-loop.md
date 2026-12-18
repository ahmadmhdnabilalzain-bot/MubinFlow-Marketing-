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

# Unit: w-judge-loop (judge reasons go back to the maker, in code)

## Why
LEDGER 4oi. The floor, visual and effect judges write verdicts with
reasons (`falls`, `notes`, `reskin`), but in the live flow they only
block: `marketingFloorPageProblems` (floor-gate.ts),
`marketingVisualDocProblems` (queue-document.ts) and
`marketingVisualProblems` (queue-expert.ts, job-launch.ts) refuse a
step without a passing verdict, and no code hands the reasons to the
maker. `marketingFloorOutcome` (contract marketing-floor-verdict.ts)
already knows back/held and `ROUNDS_MAX` = 3, but nothing runs judge,
remake, judge. The makers also do not see the judge's standards
before they make the piece.

## Read first
`packages/contract/src/marketing-floor-verdict.ts`,
`marketing-floor-aspects.ts`; services `floor-judge.ts`,
`floor-gate.ts`, `floor-guide.ts` and `floor-guide-prompts.ts` (the
one place a sent-back loop already exists: copy its shape),
`orchestrator-tasks.ts` and `orchestrator-todo.ts` (`returned()`
quotes reviewer notes into the next task: reuse it), `council-*`,
`piece-make` (`gating.ts`, `run.ts`, `takes.ts`).

## Goal and done-when
1. In the live step loop, when a piece's judge verdict is `back`, the
   step returns to the agent that made it. Its next input quotes the
   verdict: each `falls` row (aspect, ours, floor), the notes, the
   creative-director notes when present (w-cd-judge adds them; read
   them if the field exists, never require it), and picture-fit
   failures (4og). The remade piece is judged again with the next
   round number. At `ROUNDS_MAX` the piece is `held` for the operator
   with every round's verdict attached. The judge is called from the
   flow, not only from tools.
2. Standards up front: every maker's and reviewer's prompt for a
   judged piece carries the same standards the judge uses: the
   aspects and their definitions for that piece's kind (from the
   contract, so new aspects flow in by themselves), the floor
   guidelines, the picture-fit rule and the references' names. One
   function builds this block; maker, reviewer and judge prompts all
   use it, and a test fails if any of them drifts from it.
3. `piece-make`: give `takes.ts` a maximum number of attempts, and
   feed `fixesOf(g)` from the beat gate back into the next make.
4. Tests, each with a planted fault seen to fail: a sent-back piece
   reaches its maker with the reasons quoted; round 3 back gives held;
   a pass ends the loop; a maker prompt missing the standards block
   fails; the judge never runs without the round number.
5. Live run (4kg): one real social post through the flow with a
   deliberately weak first draft (for example, a buzzword headline or
   a picture of the wrong business). Show the verdict, the maker's
   next input with the reasons, the remade piece and its second
   verdict. Claude seats, metered, no money cap (4of). File it in
   `lab/w-judge-loop/live-run.md`.
6. Move the 4oi row in `org/ledger-map/4lc-4mx.json` to `enforced`
   with the tests as evidence and remove its row from
   `org/ledger-debt.json`.

## Judging hold
LEDGER 4oj: paid judging is held. Build and prove the loop with a
stub judge in tests. Do step 5's live run only when the lead says the
hold is lifted; until then stop at "ready to judge" and report.

## Out of scope
The aspects and rubric themselves (w-cd-judge, in parallel: do not
edit `marketing-floor-aspects.ts` or `tools/floor-*.mjs`), designs,
prices.

## Report
Send the lead: commit, the loop's path through the code (file:line),
tests with planted faults, the live run before and after, spend.

Branch: `claude/w-judge-loop`.
