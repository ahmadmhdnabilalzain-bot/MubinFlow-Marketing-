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

# Unit: w-capture-fixes (the reference captures that failed)

## Why
`org/visual-evidence.json` has 6 references marked `notSeen`; a
category cannot be certified (4nu) while a reference is not seen.
Known causes: cookie banners covering the page, the HorizonX home page
too large for the capture, vowels.ae returning only its loader.

## Goal and done-when
1. `tools/capture.mjs` rejects cookie banners by clicking a reject or
   necessary-only button when one exists (never "accept all"), and
   records what it did; test with a fixture page.
2. A size guard: very tall pages are captured in slices and joined,
   or the first N screens with the limit recorded; HorizonX home
   captured.
3. A retry with a longer wait and scroll for script-rendered pages;
   vowels.ae tried again. Never get round a bot check or sign-in: if
   a site refuses, record the refusal as the reason.
4. Re-capture the 6 notSeen references; for each, either seen with
   its pictures (listed in your own
   `lab/w-capture-fixes/shots.sha256` and pushed to the private repo
   with
   `node tools/references.mjs push <list>`, hashes listed, never
   committed, LEDGER 4mg/4nx) and its 15 aspects filled, or kept
   notSeen with a named reason.
5. Tests with planted faults for 1 to 3.

## Out of scope
Changing the evidence file shape; other references.

Branch: `claude/w-capture-fixes`.
