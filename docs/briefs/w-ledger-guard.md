ROLE: WORKER

# w-ledger-guard: no owner rule stays in the ledger only (LEDGER 4mx)

## Goal
Owner rule 4mx: every owner entry in LEDGER.md must be built into code
(a test or check that fails when broken), mapped in org/ledger-map/.
Build the check that enforces this, then plan the build-out of every
rule that is not yet enforced.

## Done when
1. `tools/ledger-map.test.mjs` (runs in `node --test tools/*.test.mjs`,
   so in `npm run check` and CI) fails when:
   - a LEDGER.md entry (both forms: `- **4xx**` and `### 4xx.`, and
     the early `1a`..`3v` ids; read the file to get every id form) has
     no record in org/ledger-map/*.json; a record may cover a range
     only if the map says so explicitly by listing every id;
   - a record of class "rule" has a grade other than "enforced" and
     its id is not on org/ledger-debt.json;
   - an "enforced" record names an evidence path that does not exist,
     or has no evidence that is a test file (*.test.mjs, *.test.ts,
     tests/**);
   - org/ledger-debt.json lists an id not in the ledger, has more ids
     than the frozen count written in the test (set it to today's
     count once, so the list can only shrink), or has an entry whose
     `due` date (YYYY-MM-DD) has passed;
   - a record has no class or grade (there is one today: fix it).
   Allowed classes: rule, fact, superseded. A "fact" or "superseded"
   record must say why in a `why` field (one line), so text-only
   rules cannot hide as facts; the test checks the field exists.
2. org/ledger-debt.json: every rule today graded text only, partial,
   missing or conflict, plus every unmapped rule (map it first: read
   the entry and grade it honestly; owner rules of conduct for the
   lead, reporting style, spelling and the like are still rules: say
   in `plan` how a check can hold them, e.g. a commit hook, a
   lint of pushed text, a wrapper around a tool). Each debt entry:
   {id, grade, plan (one or two lines: what check will hold it),
   files (paths the build will touch), due: "2026-12-20"}.
   Entries 4mr, 4ms, 4mt, 4mu, 4mv, 4mw, 4mx: 4mr and 4ms are built
   (tools/council-gate.test.mjs, tests named "(e) 4mj: ..."), map them
   as enforced; 4mt, 4mu, 4mv, 4mw are being built by other units
   right now: put them on the debt list with due 2026-12-18; 4mx is
   enforced by your test.
3. docs/plan/ledger-buildout.md: the debt grouped into units whose
   file sets do not overlap (at most 12 units), each with the ids,
   the files, the checks to add, and an estimate in hours, so the
   lead can brief workers from it. Do not build the debt rules
   yourself.
4. The ledger-map grading is honest: do not grade a rule "enforced"
   unless a test would fail when it is broken; when unsure, debt.

## Out of scope
Building the debt rules; editing packages or tools other than the
new test (and fixing the one map record with no class). Do not edit
LEDGER.md.

## Decisions made
- Debt list frozen at today's size, due 2026-12-20, so the build-out
  is forced and visible; the lead extends a due date only by a new
  commit naming why.
- Facts and superseded entries need a reason, so nothing escapes the
  rule by being relabelled.

## Checks
`node --test tools/*.test.mjs` (all pass, including the new one),
`npm run -s gen:check`, `node tools/check-lines.mjs`. Lines at most
80 characters, functions under about 30 lines. British spelling.
Prove the test bites (LEDGER 4kg): in a scratch copy, remove one map
record, add a debt id, and set a past due date; show each failure;
file the outputs in lab/w-ledger-guard/.

## Time limit, branch, report
Three hours. Branch `claude/w-ledger-guard`; push only there, open no
pull request. Report: counts by grade before and after, the debt
count, the unit plan's summary, check outputs.
