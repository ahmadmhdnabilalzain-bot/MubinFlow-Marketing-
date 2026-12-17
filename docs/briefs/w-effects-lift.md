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
# Unit: w-effects-lift

Goal: six effect pairs did not reach their HorizonX/Unicorn reference
in w-effects-imagery: blob vs horizonx-cobalt, film vs unicorn, gallery
vs spiral-flux (needs a helix gallery), orb vs unicorn, glass vs glow,
film vs horizonx-home-gallery. Lift each until a side-by-side shows
ours at or above the reference by eye on the criteria the effects
judge uses (read it in the earlier unit: `docs/briefs/w-effects-imagery.md`
and its lab folder).

Done when, per pair:
1. Our effect is rebuilt or a new preset is added (helix gallery for
   spiral-flux), in palette for the client-zero brand by default.
2. A side-by-side sheet (ours left, reference right, same size, still
   and a 6 second recording) made with the same tooling as
   w-effects-imagery; ours-only pictures committed as `ours-*.png`,
   sheets that contain rival frames go to the private references repo
   only (`node tools/references.mjs push <list>`, then verify with a
   pull), listed by `.sha256` in your lab folder.
3. Effect tests pass (budget, fallback, reduced motion) for every
   changed or new preset.
4. Report per pair: what changed and your honest by-eye verdict. The
   lead judges the sheets; paid judging comes after.

You need the private references repository: use add_repo for
`ahmadmhdnabilalzain-bot/MubinFlow-References` (read and push); if the
add is refused, carry on with the build and report it.

In scope: `packages/site-shaders/src/fx-*.ts` (and new fx files),
`effects.ts`, `presets.ts`, `demo.ts`, their tests,
`lab/w-effects-lift/`.
Out of scope: `export.ts` and new export files (another unit owns
them now).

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
