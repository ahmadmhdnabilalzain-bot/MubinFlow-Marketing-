ROLE: WORKER

# W-FRESH: the handover never falls behind (LEDGER 4uw)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

Owner rule 4uw, quoted: "Update the handover in the repo every 30
minutes so that if anything happens, the repo is always updated for any
other claude account i have". The lead does the updating; this unit
makes the rule a check that fails when it is broken (4lc: every owner
rule lands as a check, mapped in `org/ledger-map/`).

## Done when

1. `tools/check-handover-fresh.mjs` exists and exits 1 when either:
   - `HANDOVER.md` has no line matching
     `^Updated: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$` in its first 15 lines;
   - the newest commit on HEAD (`git log -1 --format=%cI`) is more
     than 30 minutes later than that stamp.
   It prints the stamp, the commit time and the gap. Exit 0 otherwise.
   When run outside a git checkout, or with `--no-git`, it checks only
   the stamp's presence and format.
2. `tools/check-handover-fresh.test.mjs` (node --test) covers: missing
   stamp, bad format, fresh, stale by 31 minutes, exactly 30 minutes
   (passes). Test the pure function with injected times; do not depend
   on the real repository's clock.
3. `package.json`: add a script `handover:fresh` running the checker.
   Do not add it to `npm run check` (CI runs on merged history where
   times are fixed; the lead runs it before every push).
4. `org/ledger-map/4uw-fresh.json` records 4uw as class rule, grade
   enforced, evidence the checker and its test, in the same shape as
   `org/ledger-map/4up-lean.json`. If `org/ledger-debt.json` must list
   it, follow how 4up is handled there.
5. Checks pass: `node --test tools/check-handover-fresh.test.mjs`,
   the ledger-map test (find it with `ls tools | grep -i ledger`),
   `node tools/check-lines.mjs`.

## Scope

In: the four files above, `package.json`, `org/ledger-debt.json` only
if needed. Out: `HANDOVER.md`, `LEDGER.md`, everything else.

## Rules

80-character lines, functions under about 30 lines, British spelling.
Live proof (4kg): run the checker on the real repository once and
paste its output in `docs/verification/w-fresh.txt`.

## Branch and report

Branch `claude/w-fresh` from `claude/magical-wright-yhgtbn`; commit
and push there only; open no pull request. Time limit 40 minutes.
Report: files changed, the check outputs, the live run output.
