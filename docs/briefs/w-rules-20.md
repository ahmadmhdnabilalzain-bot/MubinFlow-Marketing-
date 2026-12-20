ROLE: WORKER

# W-RULES-20: owner rules 4uy and 4uz become checks

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

Two owner rules landed in `LEDGER.md` (read entries 4uy and 4uz
only). Every owner rule must land as a check mapped in
`org/ledger-map/` (4lc).

## Done when

1. 4uz (up to 20 workers, replaces the 6 of 4up):
   - `CLAUDE.md` Lead step 3: `up to 6 (4up)` becomes
     `up to 20 (4uz)`. Change nothing else in `CLAUDE.md`.
   - `tools/rules-4up.test.mjs`: the test that pins `up to 6 (4up)`
     now pins `up to 20 (4uz)` and still fails on any other number
     (keep the mutation cases: 6 and 30 must fail). Rename the test
     title to say 20.
   - `org/ledger-map/4uz-twenty.json`: class rule, grade enforced,
     evidence `tools/rules-4up.test.mjs` and `CLAUDE.md`; note it
     replaces the count of 4up.
2. 4uy (the pool's definition of done): it is built by units already
   running (audit gate, pool exam). Record it as grade `missing` in
   `org/ledger-map/4uy-done.json` with why "built by W-POOL-EXAM and
   the audit gate", and add a debt row to `org/ledger-debt.json` in the
   shape of the 4uv row (unit W-POOL-EXAM, due 2026-12-22).
3. Checks: `node --test tools/rules-4up.test.mjs
   tools/ledger-map.test.mjs`, `node tools/check-lines.mjs`.

## Scope

In: `CLAUDE.md` (one line), `tools/rules-4up.test.mjs`,
`org/ledger-map/4uz-twenty.json`, `org/ledger-map/4uy-done.json`,
`org/ledger-debt.json`. Out: everything else.

## Branch and report

Branch `claude/w-rules-20` from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Live proof: paste the test output
in `docs/verification/w-rules-20.txt`. Time limit 25 minutes. Report:
files changed and test output.
