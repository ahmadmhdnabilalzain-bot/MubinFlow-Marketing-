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
# Unit: w-editor

Goal: close the HorizonX matrix gap "live-editor": HorizonX lets a
user open any asset in an editor with live settings (sliders, colours,
selects) and export the result. We have fixed demo pages only. Build a
settings editor for our effects and page sections.

Done when:
1. New package `packages/site-editor` (exports start with marketing):
   given an effect preset or a section, it reads its settings schema
   (ranges, colours, options; derive from `packages/site-shaders`
   presets, read only) and serves a page with a live preview and a
   panel of controls; changes apply live; a copy/export button calls
   the existing `marketingExportEffect` (read only use).
2. The panel uses the MubinFlow palette and wordmark
   (`docs/briefs/site-v3-client/palette.css`, `.../brand/`), works at
   390 and 1440 wide, keyboard reachable, 44px targets, en and ar
   (Arabic MSA, right to left).
3. Tests: schema derivation for every preset; a Playwright test that
   moves a slider and sees the canvas change; one for keyboard.
4. Live run: open the editor for three presets, change settings,
   export, pictures at 390 and 1440 in `lab/w-editor/`.

In scope: `packages/site-editor/**`, a route or start script for it,
`pnpm-workspace` entries and lockfile if needed.
Out of scope: editing `packages/site-shaders` or
`packages/site-workspace` (read only; if you need a hook there, stop
and report).

## Shared rules for this wave

- Paid model spend in this unit: none. Do not call a paid model, judge
  or image generator. Build, test in a browser, and leave the paid
  judging to the lead.
- Do not edit `org/horizonx-matrix.json`, `org/ledger-debt.json`,
  `org/ledger-map/`, `LEDGER.md` or `HANDOVER.md`: put the row change
  you want in your report and the lead makes it.
- No rival picture, recording or code is ever committed (LEDGER 4mg).
  Rival media is read from the private references clone only.
- Five other units run beside you. Stay inside your file set; a file
  you need outside it is a stop-and-report.
