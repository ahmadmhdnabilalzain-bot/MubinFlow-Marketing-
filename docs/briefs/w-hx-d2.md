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
# Unit: w-hx-d2

Goal: share HorizonX study part d (editors and tools pages, see
`docs/briefs/w-hx-study.md`, read it all) with w-hx-d, which runs
index i % 3 == 0. You take i % 3 == 2 of the sorted list
`lab/w-hx-d/urls.txt` on branch `claude/w-hx-d` (commit 27d4b111).

Do:
1. `git fetch origin claude/w-hx-d` and copy `lab/w-hx-d/` scripts
   and urls.txt into your branch (scripts only, no rows of d).
2. `pnpm install --frozen-lockfile`; run
   `cd lab/w-hx-d && node harvest.mjs urls.txt --conc 4 --mod 3/2
   --out ../w-hx-d2` (fix the playwright createRequire path if
   needed). It skips done URLs and backs off on 429; never get round a
   bot check or refusal: record it.
3. Adapt build-catalogue.mjs for your folder to write
   `org/horizonx-catalogue/d2.json` with the same row shape as d.json,
   plus a test like the part d test for your rows.
4. Rival media goes to the private references repository only
   (add_repo `ahmadmhdnabilalzain-bot/MubinFlow-References`, push with
   `node tools/references.mjs push <list>`, verify with a pull; on a
   non-fast-forward, pull --rebase then push, never force). Nothing
   rival is committed to this public repository.
5. Report: rows done of your share, refused list, private commit,
   checks.

In scope: `lab/w-hx-d2/`, a copy of the d scripts,
`org/horizonx-catalogue/d2.json`, `tools/horizonx-study-d2.test.mjs`.
No paid model calls. Time limit 6 hours; push your rows at least
every hour.
