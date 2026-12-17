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

# Unit: w-effects-imagery (the 10 effects pairs we lose)

## Why
The effects comparison (w-effects-beat, w-effects-beat-2) won 7 of 17
pairs against the references; the 10 losses are imagery-led. LEDGER
4ns/4nt: no "beat" claim without a side-by-side the lead reviews, and
nothing below the references reaches a client.

## Goal and done-when
1. Read the effects verdicts and pairs (find them under
   `lab/w-effects-beat*` and the effects hash list; pull pictures with
   `node tools/references.mjs pull <list>`).
2. For each lost pair, lift ours: better imagery (our own generated
   pictures only, metered, Nano Banana via the existing route), not
   only parameters.
3. Re-judge each pair with the existing effects judge, 3 runs, median
   per aspect; a win counts only if it holds over 3.
4. Side-by-side sheets git-ignored under
   `lab/w-effects-imagery/side-by-side/`, hashes listed, pushed private.
Report wins before and after, per pair, with medians.
Caps: pictures USD 5, judging USD 10.

Branch: `claude/w-effects-imagery`.
