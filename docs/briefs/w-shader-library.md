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
# Unit: w-shader-library

Context: LEDGER 4oa. HorizonX study part a (`lab/w-hx-a/README.md`,
`org/horizonx-catalogue/a.json`) lists what HorizonX offers; read the
rows of your family there (pictures are held privately; add_repo
`ahmadmhdnabilalzain-bot/MubinFlow-References` read-only if you need to
look at them; if refused, work from the rows). Study, never copy: no
rival code, shader source, model, sound or picture enters our work.
Everything you make is ours, original, and carries a licence file
(our own, CC0-style for client use) and a README. Every item has a
cover picture and a 12 second loop (or audio preview) made by our own
tools, checked by eye before you call it done, in the MubinFlow
palette by default where colour applies.
Goal: HorizonX lists 105 named WebGL shader components (sky, aurora,
shell, lagoon and so on). We have 15 effects. Build at least 30 new,
original shader components across the families in their rows, each a
React + TypeScript + WebGL2 component with settings (ranges, colours),
a still fallback, reduced-motion and low-power behaviour, a frame
budget, and a cover and loop.

Done when: 30+ shaders in new package `packages/shader-library`
(exports start with marketing), each with a settings schema the editor
can read (same shape as packages/site-editor derives; read it), tests
(compiles, settings clamp, fallback, reduced motion), a Playwright live
run that renders each and checks it is not blank and moves, covers and
loops in `lab/w-shader-library/` (ours only, committed small: covers as
webp under 200 KB; loops kept out of git, listed by sha256 and pushed
to the private references repo under ours/ if you have access,
otherwise left listed). A catalogue JSON of the items.
In scope: `packages/shader-library/**`, `lab/w-shader-library/`,
workspace and lockfile entries.
Out of scope: `packages/site-shaders` (another unit edits it now;
read only).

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