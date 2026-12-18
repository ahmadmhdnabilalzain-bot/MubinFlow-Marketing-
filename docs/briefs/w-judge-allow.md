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

# Unit: w-judge-allow — judging opens for one named order only

## Goal

The owner holds all judging (LEDGER 4oj, 4ok; `org/judging-hold.json`,
`tools/lib/judging-hold.mjs`). The owner wants judging live for the
mubinflow.ae website order only (LEDGER 4pl), once they lift it for
that order. Build the switch, shipped OFF. Nothing is judged in this
unit.

## Decisions (made; do not reopen)

1. `org/judging-hold.json` gains `"allow": []`: a list of
   `{ "order": "<order id>", "lifted_by": "owner", "date": "...",
   "ledger": "<id>" }`. Shipped empty. Only the owner fills it; the
   lead adds the entry when the owner says so.
2. While `held` is true, a judge run is refused unless it names an
   order id that is in `allow`. A run that names no order is refused
   as today. `held: false` keeps today's meaning (the `needs` rule).
3. The order id has to come from the run itself (the order the job
   belongs to), never from an environment variable or a flag a caller
   can set freely. Trace every judge entry point:
   `assertJudgingOpen` in `tools/lib/ensure-references.mjs` and
   `tools/lib/picture-fit.mjs`, and any TS twin in `packages/`
   (search for the hold and for `marketingEnsureReferences`). Give each
   the order id it already holds; where one has none, it stays
   refused, and you list it in the report.
4. The error message names the order and says the hold is the
   owner's.
5. Twin in TS if the packages enforce the hold, same names with the
   `marketing` prefix.

## Tests (each: plant, see it fail, remove, see it pass)

- `allow` empty: every order refused (today's behaviour).
- `allow` has order A: A is judged; order B is refused; a run with no
  order is refused.
- A malformed `allow` entry (missing `lifted_by: "owner"`) does not
  open anything.
- The shipped `org/judging-hold.json` has `held: true` and an empty
  `allow` (a test pins this, so nobody opens it by accident).
- `tools/lib/open-hold-for-tests.mjs` keeps working.

## Live run (LEDGER 4kg)

Use a temporary hold file (`MF_JUDGING_HOLD_FILE`, tests only) with a
made-up order id in `allow`. Call the real entry point for that order
up to the point just before any paid call, then for another order, and
file both outcomes in `lab/w-judge-allow/`. No model call; cost zero.

## Out of scope

Lifting the hold, any judge or model call, the judge prompts, the
`needs` list, `tools/lib/judging-hold.mjs` callers' business logic.

## Done when

The tests above pass, all checks in the header pass on your branch
merged with the latest keen-hawking, and the report lists every judge
entry point with how it gets the order id.
