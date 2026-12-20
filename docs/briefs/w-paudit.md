ROLE: WORKER

# W-PAUDIT: the pool audit as a tool that can be re-run

## Goal

The owner: "make sure the pool matter is fixed fully" (LEDGER 4uo:
"Finish the pool first"). An independent audit today
(`docs/verification/pool-audit-numbers.txt` on branch
`origin/claude/w-paud`, read it with
`git show origin/claude/w-paud:docs/verification/pool-audit-numbers.txt`)
failed 5 of 7 checks; its item lists are lost. Build the audit as one
command whose 7 checks each print PASS or FAIL with a count, and whose
item lists the fix units can work from. Do not fix the pool here.

## The seven checks (decided; do not reopen)

Read `tools/lib/knowledge-pool.mjs`, `pool-map.mjs`, `pool-audit.mjs`,
`door-scan.mjs`, `door-scan-pool.mjs`, `model-door.mjs`,
`org/knowledge-map.json` and `docs/briefs/w-pool.md` (addenda 3 to 5)
for the pool's design. Reuse their functions; do not copy them.

1. Coverage: every knowledge file under the pool's sources sits in a
   service and segment of the map, and no section of a file is left
   out of the map (`pool-leftout.mjs`). Count: items outside the map.
2. Duplication (4tx: duplicate per service, no shared section): every
   copy equals its source (bytes), and every item the map sends to
   several services is present in each of them. Count: copies that
   differ + services missing an item they should carry.
3. Scoping (4tw, 4un, 4uo): no service's segments carry an item that
   belongs only to another service (for example comment and DM
   replies outside the ads service; scheduling outside the content
   and scheduling service; website-only rules in the logo service).
   Decide by the map's own service lists plus the service words of
   4un and 4uo; list each item with file and line.
4. Contradictions: run `audit()` from `tools/lib/pool-audit.mjs` with
   no cap; then read each conflict candidate and classify it real or
   false, with one line of reason. Count: real conflicts. The real
   ones are the fix list; follow `docs/briefs/pool-fixes-rulings.md`
   R0 (order of authority) to say which side is right.
5. Model call paths (4tz): the door scan finds no model call outside
   the door, and every seat call site passes a service and writes a
   pool record. Count: call paths that fail; list each site.
6. Staleness: index shas and copies match their sources. Count.
7. Owner rules reached: every ledger rule of class rule in
   `org/ledger-map/` that governs agent work reaches the text a seat
   receives (it sits in a segment the door sends for some service, or
   in the door's fixed rules). Count: rules that reach no seat; list
   them by id. Rules about the lead's own conduct or the repository
   are out of this count; say how you told them apart.

## Done when

- `node tools/pool.mjs audit --full` prints the 7 lines
  `check N <name>: PASS|FAIL <count>` and exits non-zero on any FAIL.
  Item lists go to `lab/private/pool-audit/check-N.txt` (add
  `lab/private/` to `.gitignore`: weaknesses stay out of pushed files,
  CLAUDE.md "Everyone").
- `tools/pool-audit-full.test.mjs`: each check passes on a clean
  planted root and fails on a root with one planted fault of its kind.
- Run on the real repository; file only the 7 count lines, the date
  and the commit in `docs/verification/pool-audit-full.txt`.
- Your report lists, per failing check, the count and the items (file,
  line, one-line reason): the lead turns them into fix units. Put the
  item lists in the report itself, since `lab/private/` is not pushed.

## Scope

In: `tools/pool.mjs` (the new sub-command), `tools/lib/pool-audit-
full.mjs` (new; split into more files if it passes about 300 lines),
`tools/pool-audit-full.test.mjs`, `.gitignore`,
`docs/verification/pool-audit-full.txt`.
Out: every pack, the map, the door, `LEDGER.md`, `HANDOVER.md`,
`CLAUDE.md`. No model calls, no spend.

## Rules you need

- Copy and follow `docs/briefs/attachments/lean-rules.md` (read it first).
- Lines at most 80 characters; files under about 300 lines, functions
  under about 30; British spelling; public repository (no client
  names, figures or secrets; no weakness lists in pushed files).
- UAE only (4fq).

## Branch and report

Branch `claude/w-paudit` from the current HEAD; commit with explicit
paths; push only there (`git push -u origin claude/w-paudit`, retry
network errors up to 4 times); no pull request. Time limit: 90
minutes. Report: commit id, the 7 count lines, the item lists per
failing check, test totals, and any check you could not decide.
