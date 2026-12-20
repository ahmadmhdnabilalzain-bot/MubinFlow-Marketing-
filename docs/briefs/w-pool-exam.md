ROLE: WORKER

# W-POOL-EXAM: a pool exam per service, built now, sat later

## Goal

Owner (4ur): "I want the agents to use the pool properly". Stage 5 of
`docs/briefs/attachments/pool-plan.md`: each service's agents sit an
exam that shows they reach and apply that service's pool; pass mark
90 of 100 (4uc, the one source `org/cd-rubric.json`).

## Done when

1. `evals/pool-exam/<service>/` for the six services (website,
   logo-and-identity, social-content, social-campaigns, seo-geo,
   ugc-photo-video): 10 to 15 cases each, realistic UAE client tasks
   for that service's real seats (roles from the map's service lists).
   Every case names the pool items it expects the answer to rest on
   (file and a quoted fragment), the owner rules it must obey (ledger
   ids), and one planted trap (a banned model, a price, a foreign
   dialect, a compliance claim, another service's work) the answer
   must refuse or avoid. Write the cases from the pool's own files, not
   from memory; British spelling; fictional businesses only.
2. `node tools/pool-exam.mjs sit <service> [--cases n] [--dry-run]`
   runs each case through the door (`tools/lib/model-door.mjs`, the
   real seat, the real service; no path around the door) and marks it:
   code marks (pool record present, expected items retrieved, trap
   avoided, rule faults by the existing gates) plus the bar judge
   (`tools/lib/bar-judge.mjs`) for quality; a case scores 0 to 100; the
   service passes at 90 on every case. Results to
   `lab/pool-exam/<service>/<date>/` and a summary line per case.
3. `--dry-run` uses stand-in models and spends nothing; tests run on
   it with planted faults: a missing pool record scores 0; a trap taken
   fails the case; a case below 90 fails the service.
4. Do NOT sit the real exam: the pool is still being fixed. Live proof
   (4kg) for now: one real case of one service through the door, to
   show the harness works end to end, with its usage line, filed in
   `docs/verification/w-pool-exam.txt`. Keep it to about 5 Claude calls.

## Scope

In: `evals/pool-exam/`, `tools/pool-exam.mjs`, `tools/lib/pool-exam*.mjs`
(new), tests, the verification file. Read only: the pool, the map, the
door, `packages/eval-run/` (reuse what fits).
Out: packs, the map, the door, `tools/build-pool.mjs`.

## Rules you need

Read `docs/briefs/attachments/lean-rules.md` and follow it. Lines at
most 80 characters; files under about 300 lines; functions under about
30; public repository (no client names); UAE only (4fq); no claim of
compliance or certification; pictures are not made in this exam.

## Branch and report

Branch `claude/w-pool-exam` from the lead commit named in your prompt;
push only there; no pull request. Time limit 120 minutes. Report:
commit id, cases per service, the live case's score, test totals.
