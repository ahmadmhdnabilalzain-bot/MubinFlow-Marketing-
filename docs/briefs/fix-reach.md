ROLE: WORKER

# FIX-REACH: the door hands each seat the passages its task needs

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

The pool exam's offline check (`node tools/pool-exam.mjs reach
<service>`, on branch `claude/w-pool-exam`, merged into the
integration branch) shows the door's retrieval does not deliver these
expected files for these cases:

- logo-09: `skills/business-kit-designer/frameworks/what-we-never-state.md`
- soc-01: `skills/arabic-editor/frameworks/gulf-dialect-by-placement.md`,
  `skills/social-media-manager/frameworks/arabic-register.md`
- seo-01: `skills/seo-specialist/playbooks/local-seo.md`
- seo-08: `skills/seo-specialist/frameworks/geo-aeo-strategy.md`
- ugc-08: `skills/compositor/playbooks/when-not-to-composite.md`
- ugc-09: `skills/film-editor/playbooks/hide-generated-faults.md`

Owner rule 4uy: agents must use the pool, not just have access. Find
why the retrieval misses each one (passage index, ranking, segment not
sent whole, the file not seated in that service, a scope cut) and fix
the cause in the retrieval or the map, so a seat doing that task is
handed the file. Do not change the exam cases (`evals/pool-exam/`):
they are the probes.

## Done when

1. `node tools/pool-exam.mjs reach <service>` delivers every expected
   file of every case, for all six services.
2. `node tools/pool-exam.mjs sit <service> --dry-run` passes 10 of 10
   for all six.
3. The cached prefix stays stable: any retrieval change sits after the
   cache boundary (`tools/lib/prompt-cache.mjs`); the prompt-cache and
   door-cache tests pass.
4. A regression test: for each miss above, a test asserts the passage
   is retrieved for the case's task text.
5. `node tools/pool.mjs audit --full` counts do not rise on any check.
6. Live proof (4kg): one real case (seo-08) through the door, about 2
   Claude calls; file the usage line in `docs/verification/fix-reach.txt`.

## Scope

In: the door's retrieval (`tools/lib/model-door.mjs` passages part and
any `tools/lib/pool-passages*` or index code), the map rows for these
files (`org/knowledge-map.json` or its parts), new tests. Out:
`evals/pool-exam/`, pack texts, `HANDOVER.md`, `LEDGER.md`.

## Branch and report

Branch `claude/fix-reach` from `origin/claude/magical-wright-yhgtbn`
(fetch it fresh); push there only; no pull request. Time limit 75
minutes. Report: cause per miss, the fix, reach and dry-run results,
test output, the live line.
