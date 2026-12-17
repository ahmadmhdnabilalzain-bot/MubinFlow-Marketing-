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
# Unit: w-effects-frameworks

Goal: close the HorizonX matrix gap "export": our effects export as
plain HTML only. Add React (TSX) and Svelte exports for every preset
in `packages/site-shaders`, each verified working in a real browser.

Done when:
1. `marketingExportEffect` (export.ts) takes a format
   `"html" | "react" | "svelte"`; html output is unchanged byte for
   byte (test it).
2. React and Svelte outputs are self-contained components (props for
   the preset settings, cleanup on unmount, reduced-motion respected,
   the same fallback as html).
3. Tests in `packages/site-shaders/tests/`: every preset in every
   format compiles (React via esbuild or tsc JSX, Svelte via the
   svelte compiler as a dev dependency; list any new dependency).
4. Live run: a script mounts each React and Svelte export in
   Chromium (Playwright, pre-installed), takes a picture and checks
   the canvas is not blank; pictures and log in
   `lab/w-effects-frameworks/`.

In scope: `packages/site-shaders/src/export.ts`, new
`export-react.ts`, `export-svelte.ts`, their tests, the package.json
of site-shaders (dev deps only), lockfile.
Out of scope: `fx-*.ts`, `effects.ts`, `presets.ts` (another unit is
changing effects now: read them, do not edit).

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
