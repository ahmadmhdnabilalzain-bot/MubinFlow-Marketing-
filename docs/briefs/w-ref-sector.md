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

# Unit: w-ref-sector — every reference carries its business sector (4oq)

Branch: `claude/w-ref-sector`. LEDGER 4oq.

## Goal
The 83 entries of `org/visual-evidence.json` have a category (website,
social, brand, seo) but no business sector, so an agent cannot ask for
"the best clinic references for layout" and reads every site instead.
The 89 study sites in `org/floor-guidelines.json` (`sites[]`) already
carry a sector from the 22 sector guideline files in
`skills/web-developer/library/floor/guidelines-*.md`.

## Decisions (made; do not reopen)
1. Add `sectors: [..]` to every evidence entry, values only from the
   22 sector ids (plus `general` for a cross-sector site). Take it from
   `org/floor-guidelines.json` sites where the id matches; label the
   rest yourself from the entry's own notes and pages (no model call
   needed; if you use one, Sonnet through `tools/lib/claude-ask.mjs`,
   metered, under USD 1, and it is labelling, not judging).
2. One lookup, `tools/lib/reference-index.mjs`
   `referencesFor({ kind, sector, aspect })`, with a contract twin
   (`marketingReferencesFor`) held to it by a test. It returns the
   entries and the pictures for that aspect only, in a stable order;
   an unknown sector or kind throws, no fallback to everything.
3. Use it where references are picked today: `referencesOf` in
   `tools/lib/visual-floor.mjs` and its twin, so a job with a known
   sector gets that sector's references plus `general`. With no sector
   the current list is used and the verdict says "sector unknown".
4. Blank pictures: an entry whose aspect points at a picture that the
   blank check in the recapture unit marks blank must fail a test
   (read the blank list that unit files; if it is not merged yet, add
   the test with the list empty and say so).
5. Do not edit `skills/**` (the w-judge-loop unit generates a shared
   pack from the evidence file and will read your `sectors` field).
   Do not edit `packages/runner/**`.

## Done when
- Tests: every evidence entry has known sectors; a missing or unknown
  sector fails; `referencesFor` by sector returns only that sector and
  general; twins agree. Plant each fault, see it fail, restore.
- `org/ledger-map/4lc-4mx.json` row 4oq is `enforced`, debt row gone.
- Live run in `lab/w-ref-sector/`: for a made-up Dubai dental clinic
  page and a made-up Abu Dhabi restaurant post, list the references,
  pictures and characters the lookup returns before and after, so the
  saving is shown in numbers.
