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

# Unit: the floor covers every visual piece (LEDGER 4nt, 4ns, 4mg)

## Why
The owner: nothing visual may reach them or a client below any site
on the whole reference list. Today the floor gate
(`packages/marketing/src/marketing/services/floor-gate.ts`,
`floor-judge.ts`, contract `marketing-floor*.ts`) judges website
pages and concepts against three floor sites of a sector. 4nt widens
it: every visual kind, judged against every reference of its kind.

## Do
1. `org/reference-floor.json`: the whole reference list grouped by
   kind: website (the floor sites in `MARKETING_FLOOR_SITES`, the 47
   reference sites, horizonx.so), seo (`org/seo-rivals.json`), brand
   and card (`org/brand-rivals.json`), social (`org/social-rivals.json`),
   with which visual kinds each group judges (page, concept, logo,
   kit, card-page, post, story, ad, report, deck, guide, email).
   A test fails if a rival or reference in any of those files is
   missing from it.
2. Widen the verdict contract and the gate: a verdict names the
   visual kind and the reference ids it was judged beside; it must
   list every reference of that kind that has pictures (a worker,
   w-visual-evidence, is filing pictures in
   `org/visual-evidence.json`; read it when present, and treat a
   reference without pictures as "not seen", which blocks a pass for
   that kind until it is captured or the lead marks it unreachable).
   The pass rule is 4mg's, against the best of all of them.
3. Gate every path that shows or delivers a visual piece: client
   approval, delivery, and the owner preview. Find them (search
   `packages/` and `apps/web` for deliver, approve, preview, publish
   of visual kinds) and make each refuse without a passing verdict
   for that piece's version. Add `tools/owner-show.mjs <file>
   --verdict <path>` that refuses to stage a picture for the owner
   without a passing verdict, for the lead's use.
4. Tests for each gate, with planted faults (missing reference,
   verdict below one reference, wrong version, not-seen reference).
5. Map 4nt in `org/ledger-map/4lc-4mx.json` with the tests, and
   remove its debt row in `org/ledger-debt.json` (insert/remove by
   text, never reformat these files).
6. Live run: judge the current sample card page
   (`lab/w-brand-beat/shots/card-en-390.png`) against the card
   references with the real judge seat (Claude only, through
   `tools/lib/claude-ask.mjs`), and file the verdict: we expect a
   fail, which proves the gate.

Out of scope: `org/visual-evidence.json` and its check (w-visual-
evidence), the card page design (w-card-redesign), agent packs
(w-senior-bar).
