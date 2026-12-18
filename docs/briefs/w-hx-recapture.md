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

# Unit: w-hx-recapture (redo the HorizonX captures that show a spinner)

## Why
Gap workers found that about a fifth of the held HorizonX tool
captures (shader editor, mockup editor and others) show a loading
spinner or a blank stage: the page's WebGL did not draw in headless
Chromium. Those rows cannot be judged, so they stay gaps forever.

## Read first
`org/horizonx-catalogue/*.json`, `lab/w-hx-*/` (how the captures were
made and listed), `tools/capture.mjs`, `packages/web-capture`,
`tools/references.mjs`. Rival media lives only in the private
references repo (4mg, 4nx); use a sparse clone as the other workers do
(`git clone --depth 1 --filter=blob:none --sparse`, then
`git sparse-checkout set` the folders you need, and
`MF_REFERENCES_DIR=<dir>`).

## Goal and done-when
1. Find every held capture whose stage is blank or a spinner, by code
   (for example: stage area near one colour, or the same as the page's
   loading state), not by hand. Write the list with the rule used to
   `lab/w-hx-recapture/blank.md` (counts per catalogue part).
2. Add a GPU mode to capture: software WebGL (SwiftShader / ANGLE
   flags for the pre-installed Chromium), a wait until the canvas has
   drawn non-blank pixels (with a time limit), and a test that a local
   WebGL page captures non-blank in this mode and blank without it.
3. Recapture every listed page in that mode. Push the new captures to
   the private repo, update the `.sha256` lists, pull back and check.
   A page that is still blank after the wait is listed with its reason;
   a page that refuses us (bot check, 403) goes in
   `org/refused-references.json` with date and reason (4od). Never get
   round a bot check.
4. Live run (4kg) filed in `lab/w-hx-recapture/live-run.md`: counts
   before and after, three before/after pairs checked by eye (kept
   private).

## Out of scope
Judging, building our own tools, the catalogue rows' ownership.

## Report
Send the lead: commit, blank count before and after per part, pages
still blank with reasons, tests with a planted fault.

Branch: `claude/w-hx-recapture`.
