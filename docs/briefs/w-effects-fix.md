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
# Unit: w-effects-fix-N (two effects each, rebuilt until they win)

Five workers run this brief side by side. Your start message names
your N and your two effects:
- 1: film, orb      - 2: sculpt, blob    - 3: glow, glass
- 4: star, tunnel   - 5: gallery, chroma

## Why
LEDGER 4nh: every live effect has a judged pair against a rival that
it wins, or a filed gap. After round 6 (`org/effects-verdicts.json`,
`org/effects-gaps.json`, unit w-effects-lift-2) these effects lose to
their HorizonX or Unicorn Studio piece, mostly on colour, layout,
imagery and originality. LEDGER 4nt: nothing below the references
reaches a client.

## Goal and done-when
For each of your two effects and each of its rival pairs in
`org/design-rivals.json`:
1. Pull the rival media (`node tools/references.mjs pull <list>`, the
   lists named in the pair rows) and look at ours and theirs by eye,
   still and moving. Read the losing verdict's per-aspect scores.
2. Rebuild the effect boldly (a new look, not a tune-up), inside the
   palette of the client-zero brand by default, keeping budget,
   fallback and reduced-motion behaviour and their tests.
3. Judge with `tools/effects-beat.mjs` on your pairs only. Claude
   seats have no money cap (LEDGER 4nd, 4of); spend is metered and
   you report it. Repeat build and judge until each pair wins, or
   after five rounds on a pair file the gap with the scores and the
   next change you would make.
4. A win replaces the gap row; a loss updates it. Never weaken
   `packages/marketing/tests/marketing/services/effects-beat.test.ts`.
5. Side-by-side sheets with rival frames go to the private references
   repo only (push, then pull to verify); ours-only frames may be
   committed as `ours-*.png` (LEDGER 4mg, 4nx).

## In scope
`packages/site-shaders/src/fx-<yours>.ts` (new fx files for your
effects too), the entries for your effects in `presets.ts`,
`effects.ts` and `demo.ts`, their tests, your effects' pin lines in
`packages/site-shaders/tests/export-frameworks.test.ts`, your rows in
`org/design-rivals.json`, `org/effects-verdicts.json` (append only)
and `org/effects-gaps.json`, and `lab/w-effects-fix-N/`.

## Out of scope
Other effects, `export*.ts`, the judge, `LEDGER.md`, `HANDOVER.md`,
`org/ledger-*`. Four other workers edit the same JSON and preset files
for other effects: touch only your own entries, so merges stay clean.

## Checks
`npx vitest run` in packages/site-shaders and packages/marketing,
`node --test tools/*.test.mjs`, `node tools/check-lines.mjs`. Live run
in `lab/w-effects-fix-N/live-run.md`: each round's scores and spend.
Report: commit, per pair the final verdict and scores, spend, what is
left. Time limit 6 hours. Branch: `claude/w-effects-fix-N`.
