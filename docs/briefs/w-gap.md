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
# Unit: w-gap-X (close one family of HorizonX gaps)

Several workers run this brief side by side. Your start message names
your X, the catalogue gap units you own and your code folder:

- shaders: shader-editor; packages/shader-library
- props: 3d-prop-library, w-hx-3d-library, env-3d; tools/lib/asset-3d
  and lab/w-gap-props
- image-fx: image-effect-editor; packages/image-effects (new)
- templates: template-library, w-hx-templates-library,
  section-library, dashboard-library; packages/page-templates (new)
- logos: placeholder-logo-library, brand-pack; packages/logo-library
  (new)
- mockups: mockup-studio, w-hx-mockup-editor; packages/mockup-studio
  (new)
- cursors: cursor-library; packages/cursor-library (new)
- mcp: w-hx-mcp-server; packages/library-mcp

## Why
LEDGER 4oa: every thing HorizonX offers and every claim it makes is
held by a file of ours that really does it, or carried as a named gap
until closed; complexity is never a reason to leave a row out. The
catalogue (`org/horizonx-catalogue/{a,b,c,d,d2,d3}.json`, test
`tools/horizonx-catalogue.test.mjs`) lists 2000 gap rows. LEDGER 4nt:
nothing visual below the references reaches a client.

## Goal and done-when
1. List your rows: every row whose gap unit is one of yours. Pull
   their HorizonX captures (`node tools/references.mjs pull` on the
   part's `.sha256` lists) and study them by eye: what each does,
   its controls (min, max, step), its exports, how it moves.
2. Build our own equivalent for each row in your code folder. Our own
   work, never a copy of their code, art or text (4lc, 4mg). Same
   kind of controls and exports or better.
3. Judge each against its HorizonX capture side by side with the
   existing judges (`tools/effects-beat.mjs` for moving pieces,
   `tools/floor-all.mjs` for still ones; add a kind with a test if
   none fits). Claude judging has no money cap (4nd, 4of); report
   the spend. A row moves from gap to ours only with a winning
   verdict file named in the row; otherwise keep the gap and record
   the scores and the next change. Group near-identical rows (one
   generator with presets may hold many rows) but judge at least one
   row per preset family.
4. Pictures: our own only, through the metered route, at most USD 1
   for the unit; most of this work is code-drawn and needs none.
5. `tools/horizonx-catalogue.test.mjs` passes; plant one fault in a
   row you moved to ours (point it at a missing file) and show it
   fails.

## In scope
Your code folder, its tests, your rows in the catalogue JSON files
(edit only your own rows; others edit theirs), `lab/w-gap-X/`, and
any reference evidence rows you add.

## Out of scope
Other units' rows and folders, `packages/ui-library` (another worker),
`packages/site-shaders` (effects workers), `LEDGER.md`, `HANDOVER.md`,
`org/ledger-*`. A file you need outside this is a stop-and-report.

## Checks
`pnpm install --frozen-lockfile`, `npx vitest run` in your package,
`pnpm -r typecheck`, `node --test tools/*.test.mjs`, `npm run -s
check:a`, `node tools/check-lines.mjs`. Live run in
`lab/w-gap-X/live-run.md`. Push each round. Report: commit, rows moved
to ours (with verdict files), rows still gaps (scores, next change),
spend. Time limit 8 hours. Branch: `claude/w-gap-X`.
