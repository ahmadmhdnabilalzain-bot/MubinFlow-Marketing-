ROLE: WORKER

Standards: docs/standards/judge-standards.md

# W-GAPS-PLAN: bring the gaps list up to the owner's rulings, then plan

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

`org/workflow-gaps.json` holds 106 rows of the rival comparison: 80
proven, 26 open. Some open rows describe a service the owner has since
redefined. Bring the rows up to date, then split the buildable work
into units whose file sets do not overlap, so the lead can start them
in parallel. You write the list and the plan; you build nothing else.

## Owner rulings to apply (read these LEDGER entries only)

4uk, 4ul, 4um (social content and scheduling: form, open briefing
chat, two packages, scheduling through platform APIs), 4un (social is
two services: content and scheduling; paid ads campaign management on
every ad platform), 4uo (comment and DM replies belong to the ads
service; ads has its own form and workflow; both bill monthly, paid in
full in advance), 4sm, 4ts, 4ua (judging and the senior review are
held), 4me (client Arabic held), 4ro (no prices yet), 4tr (visual
making paused), 4fq (UAE only).

## Done when

1. Every `CAM-*` row describes the ads campaign management service of
   4un and 4uo, not "scheduling and campaign management": its steps,
   code pointers that exist today (grep to confirm each), its gap.
   Scheduling steps move to the `SOC-*` journey if missing there. Rows
   superseded by a ruling say so and name the ruling. Keep ids stable;
   add new ids for new steps.
2. Every open row has a `blocker` field: `owner` (names the ruling: a
   hold, a price), `build` (code is missing) or `knowledge` (pool
   content is missing; it will enter through ingest, 4uv).
3. `docs/plan/gaps-units.md`: the `build` rows grouped into units of
   about 1 to 3 hours each. Per unit: id, rows it closes, the files it
   creates or changes (paths, checked against the tree), the tests it
   adds, what it needs from another unit, and the live proof it can
   run while judging is held (4kg; a held step uses its recorded
   stand-in, as today). No two units share a file. Mark which units
   can start now in parallel.
4. Whatever test checks `org/workflow-gaps.json` still passes (find it:
   `grep -rl workflow-gaps tools packages --include=*.test.*`), and
   `node tools/check-lines.mjs`.

## Scope

In: `org/workflow-gaps.json`, `docs/plan/gaps-units.md`, and the
gaps-list test only if its schema needs the new `blocker` field.
Out: all code, packs, pool, `HANDOVER.md`, `LEDGER.md`.

## Branch and report

Branch `claude/w-gaps-plan` from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 50 minutes. Report: the
count of rows by blocker, the units with their file sets, and which
can start now.
