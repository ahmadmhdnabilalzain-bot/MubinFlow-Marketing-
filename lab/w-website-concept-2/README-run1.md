# make website-concept, live run 2 (4kg)

Copy of the real order `mubinflow-ae-site`, `MF_JOBS_ROOT` at the copy,
nothing written to the repo `jobs/`. Maker and review on the creative
director's own Opus seat (no `--model`). Before it: `amend` with the
owner's 14 Dec words and the six coming-soon products.

## Result: refused, no review reached

`make-out-of-step` after one revision. The gate (`keptProblems`) said
every changed field of council-1 and council-2 (and more) was "not
listed in `corrections`". The maker had listed them: its submitted
documents carry `corrections` for each changed field. The product store
dropped the list, because the stored concept schema
(`MarketingWrittenConcept`) did not know the field and stripped it.

Cause: the code gate was added without the schema field (am-14). Fixed
afterwards in `packages/contract/src/marketing-landing-concepts.ts`
(`corrections`, optional, strict entries) with the test
"am-14: the stored concept schema keeps the corrections list" (fails
without the field). The run was not retried (the lead's rule).

Spend: USD 5.77 (bench 0.18, maker v1 2.38, maker v2 3.21).
Files: `output.txt`. No review file and no sheet exist: the review was
never asked.
