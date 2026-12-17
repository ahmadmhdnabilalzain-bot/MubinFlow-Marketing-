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

# Unit: ledger build-out, one unit (LEDGER 4mx)

Your start message names your unit, e.g. U02.

## Do
1. Read `docs/plan/ledger-buildout.md` under your unit: its ids and
   the files only your unit may touch. Read
   `docs/plan/ledger-buildout-checks.md` under your unit for the check
   each id needs, and each id's line in LEDGER.md.
2. For each id, build the check so a test fails when the rule is
   broken. New tests go in `tools/rules-uNN.test.mjs` (NN your unit)
   or the owned test files listed. Code changes stay in owned files.
   A rule that is only conduct (lead behaviour) is held by a lint or
   hook only if one of your owned files can do it; else report it as
   "cannot be enforced in owned files" with the reason.
3. Plant each fault, see the failure, remove it.
4. In `org/ledger-map/` mark each done id enforced with evidence
   (test file and test name), and remove it from
   `org/ledger-debt.json`. Lower `FROZEN_DEBT` in
   `tools/ledger-map.test.mjs` by the number you removed. These three
   shared files: change only your own ids' entries and the one number;
   the lead merges conflicts there.
5. Live run per rule where it has behaviour (a real tool run on a
   realistic internal case), filed in `lab/<your-branch>/`. No paid
   call above USD 2 in total without saying so in the report.

## Done when
Every id of your unit is enforced, or reported with a reason; checks
pass.
