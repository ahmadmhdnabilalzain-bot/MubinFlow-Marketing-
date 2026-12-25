# @payroll/marketing-e2e-agency

One test that takes one invented client (Nuqta Coffee Roasters, a
speciality roaster in Dubai, English and Arabic, a site on 127.0.0.1)
through the real code path as far as it reaches today: intake,
onboarding, strategy, the content calendar, two posts (one generated),
post-production, the client's approval, publishing to the demonstration
Instagram, the Arabic review and the first report.

- The pilot's driver (`@payroll/marketing-pilot`) walks the documents and
  enters the client's decisions. The worker service's tick makes the
  posts; the action worker publishes them.
- Model answers are recorded in `src/recorded.ts`; nothing calls a model.
  Media is the host's own stand-in; the picture file, the platform's
  daily limit and the publishing log are put in by hand (`src/later.ts`),
  each listed in `STANDINS`.
- `STANDINS` (src/later.ts) lists what the run stands in for. The test
  fails if the run shows an id not listed, or a listed one it no longer
  shows.

Run: `pnpm --filter @payroll/marketing-e2e-agency test`. No other
package is edited.

## Practice clients (the exam of the interview)

Real model calls, run by hand from the repository root, each with
`NODE_USE_ENV_PROXY=1 node --import tsx packages/e2e-agency/src/practice/`
and one of:

- `round.ts --label <name> [--n 20] [--watch] [--reuse]`
- `compare.ts <label>`: the same clients with a plain Claude, judged blind
- `planted.ts`: four planted faults the watch and the judges must catch

Invented clients and scores are in `docs/verification/practice-clients/`;
transcripts and judgements stay in `jobs/practice-clients/private/`
(git-ignored). `npm run release:intake` fails until a full round of 20 new
clients and every kept failure pass on the present prompts, guides and model.
