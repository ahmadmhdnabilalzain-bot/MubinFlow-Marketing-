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

# Unit: map the repository against the master build plan (LEDGER 4nn)

## Why
The owner handed over `docs/history/chat-owner-master-build-plan.md`, the
target picture of the company. Its section 18.4 asks for Phase 0
first: know what exists before building more. Our rules stay in
force (`LEDGER.md`); the plan is read with them.

## Do
1. Read `HANDOVER.md`, `docs/plan/phases.md`, `LEDGER.md`, the plan,
   and the code (`packages/`, `apps/`, `tools/`, `skills/`, `org/`).
2. `org/master-plan-map.json`: one row per numbered plan section and
   sub-section (1 to 19). Each row: status (held, partial, missing,
   out: not for us, e.g. other markets under 4fq), where we hold it
   (file paths that exist), the gap in one or two lines, and the
   ledger rules that touch it.
3. Mark every place where the plan and a ledger rule disagree, with
   both texts quoted short. Do not settle them: list them for the
   lead. Known one to check: per-piece release by a person versus a
   standing release set once by the client (LEDGER around lines
   126-370).
4. `docs/plan/master-plan-gap.md`: the architecture map in one page
   (packages and how work flows from order to delivery), the
   security and permission gaps, test coverage per package, and a
   ranked backlog of units (each: goal, done-when, files, size,
   depends on). Rank by the plan's section 17 first release bundle
   and section 4.3 policy gate first.
5. Section 2 rivals are already being built by workers w-seo-beat,
   w-brand-beat, w-social-beat and w-effects-beat: mark those rows
   partial with that note; do not touch their files.
6. Test `tools/master-plan-map.test.mjs`: fails when a plan heading
   has no row, a held row cites a path that does not exist, or a row
   is missing status or gap. Plant each fault and see it fail.
7. Map 4nn in `org/ledger-map/4lc-4mx.json` (partial: the map is
   held, the build is the backlog) and update `org/ledger-debt.json`.

## Out of scope
Building any backlog unit. Changing any existing behaviour. Files of
the four rival workers.

## Live run (4kg)
Run the order flow once on a made-up UAE case with the real tools
(no paid call needed), and use what it really does, not what the
docs say, to fill the map. File the output in `lab/w-plan-gap/`.

## Done when
Map, gap document and test filed, checks pass. Report the top ten
backlog units, the conflicts found, and anything the plan asks that
touches spending, public brand output or contacting people.
