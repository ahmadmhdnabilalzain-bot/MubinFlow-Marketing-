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

# Unit: w-arabic-pending (four Arabic strings still held)

## Why
`apps/web/src/i18n/arabic-gate.ts` holds four strings back from
Arabic screens: `signup.terms`, `signup.checkout`, `me.help`,
`me.assisted`. The Arabic gate requires a reviewed record before an
Arabic string is shown (MSA, LEDGER on Arabic review); until then the
screens show English inside Arabic pages.

## Goal and done-when
1. Write each string in MSA, from the English meaning, through the
   existing Arabic review route the gate reads (find how other strings
   got their records: grep the records file the gate loads).
2. Each string passes the gate with its record; the pending lists are
   empty; the "Need help?" widget label is covered too if it is a
   separate key.
3. Screens checked in Arabic, phone 390 and desktop 1440, light and
   dark: shots in `lab/w-arabic-pending/` (JPEG).
4. A test fails if a pending key is shown without a record (likely
   exists; extend it if not).

## Out of scope
Other strings; layout (w-app-design does the look).

Branch: `claude/w-arabic-pending`.
