ROLE: WORKER

# W-LEAN: run sessions lean (LEDGER 4up)

## Goal

The owner's weekly allowance ran out because every session read about
150k tokens of notes and up to 30 sessions ran at once, checked every
5 minutes. The owner ruled (4up, quoted at the end of this brief):
at most 6 sub-sessions at once, checks every 15 to 20 minutes, workers
read their brief only, and `HANDOVER.md` holds the current state only.
Make the standing documents say so and make a check fail when they
stop saying so.

## Done when

1. `docs/history/handover-archive.md` exists. It holds, verbatim and
   in order, every section of `HANDOVER.md` from the line
   `## START HERE (19 December 2026, 15:20 UTC: move to another account)`
   to the end, under a one-paragraph header saying it is history,
   moved from `HANDOVER.md` on 20 December 2026 (4up). `HANDOVER.md`
   keeps only the sections above that line (the lead rewrites them
   after you; do not edit their wording beyond what step 3 needs).
2. `CLAUDE.md`:
   - The opening paragraph says the lead reads `HANDOVER.md` first;
     a worker reads its brief only, not `HANDOVER.md` or `LEDGER.md`.
   - Lead step 3: "up to 6 (4up)" in place of "up to 30 (4fn, 4sq)".
   - Lead step 5: check every worker every 15 to 20 minutes (4up), in
     place of every 5 minutes.
   - Worker section: add "Read your brief, not `HANDOVER.md` or
     `LEDGER.md`: the brief quotes the rules you need (4up)."
   Keep every other line and every other rule as it is.
3. Every test that reads `HANDOVER.md` or `CLAUDE.md` for a phrase
   still passes (`grep -ln "HANDOVER.md\|CLAUDE.md" tools/*.test.mjs`).
   Where a phrase moved to the archive, point the test at
   `docs/history/handover-archive.md` or, if the rule is superseded by
   4up (the 20/30 session count, the 5 minutes), change the pattern to
   the 4up wording. Change no rule other than those.
4. New `tools/rules-4up.test.mjs`, in the style of
   `tools/rules-u08.test.mjs` (real file must pass; a copy with the
   rule removed must fail):
   - CLAUDE.md says up to 6 (4up), 15 to 20 minutes, and that a
     worker does not read HANDOVER.md or LEDGER.md.
   - CLAUDE.md does not say "up to 20" or "up to 30" or "every 5
     minutes".
   - HANDOVER.md is at most 250 lines.
5. `org/ledger-map/`: a new file `4up-lean.json` with a row for 4up
   (class rule, grade enforced, evidence the new test). Look at the
   other files and at `tools/ledger-map.test.mjs` for the exact
   schema, including how a superseded entry is written; mark 4fn's
   session count, 4sq's count and 4bz as superseded by 4up the way the
   existing rows do it (see the 4bz row in `org/ledger-map/1a-4ck.json`).
6. Regenerate every generated file the change touches (the pool and
   rules register: `docs/ledger/rules-in-force.md` and the others
   built by `tools/build-pool.mjs`; read `package.json` scripts for
   the regenerate commands, e.g. `gen:` scripts).
7. Checks, all green except failures that are already red on the base
   commit (list those, with proof they fail on the base too):
   `node tools/check-lines.mjs`, `node --test tools/*.test.mjs`.
8. Live proof (LEDGER 4kg): run the new test on the real repository
   and on a planted copy (CLAUDE.md with "up to 30"), capture both
   outputs into `docs/verification/w-lean-run.txt`.

## Scope

In: `HANDOVER.md` (the cut only), `docs/history/handover-archive.md`,
`CLAUDE.md`, `tools/*.test.mjs` that read those files,
`tools/rules-4up.test.mjs`, `org/ledger-map/` (new file, superseded
markers), generated files, `docs/verification/w-lean-run.txt`.
Out: `LEDGER.md` (the lead's; 4up is already written there), every
pack, package and other tool.

## Rules you need

- Lines at most 80 characters; files under about 300 lines; British
  spelling. Repository is public: no client names, figures, secrets.
- 4up (owner, 2026-12-20): "apply both and resume the work". At most
  6 sub-sessions at once; checks every 15 to 20 minutes; a worker
  reads its brief, not HANDOVER.md or LEDGER.md; HANDOVER.md holds
  the current state only, older state in
  `docs/history/handover-archive.md`.

## Branch and report

Work on branch `claude/w-lean`, created from the current HEAD. Commit
with explicit paths, push only to `claude/w-lean`, open no pull
request. Time limit: 60 minutes. Report: the commit id, each done-when
item with how you checked it, the test totals, and any pre-existing
failure with its proof.
