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
# Unit: w-option-keep

Goal: LEDGER 4nz, the part due now. No option shown to a client is ever
deleted. Today dropped website concepts are kept as lesson candidates
(`packages/marketing/src/marketing/services/lesson-concept.ts`). Find
every place the flow shows a client a set of options (concepts,
looks, palettes, social families, copy variants, anything picked from
a set) and make each keep all shown options with the pick, append
only.

Done when:
1. A list of every option-showing place, in
   `org/option-sites.json` (file, export, what is shown).
2. Each keeps the shown set and the pick in one append-only record
   shape (`MarketingShownOptions`: order id, step, shown ids, picked
   id, time), stored through the existing store layer.
3. `tools/option-keep.test.mjs`: fails if any listed site can drop an
   option, or if a new option-showing export appears that is not
   listed (scan the source the way `tools/reference-consumers.test.mjs`
   does). Planted faults: a site that deletes, an unlisted site.
4. Live run: run the website concept step for client zero (or the
   nearest runnable step without paid calls; say which) and show the
   kept record in `lab/w-option-keep/`.

In scope: `lesson-concept.ts`, the option-showing files you list (only
the lines that keep options), a new
`packages/marketing/src/marketing/services/shown-options.ts` with its
test, `org/option-sites.json`, `tools/option-keep.test.mjs`.
Out of scope: anything about MarketingPeriod or period strings (another
unit is refactoring those now; if a site you need is in such a file,
list it and stop on that site), the learning library itself (later).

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
