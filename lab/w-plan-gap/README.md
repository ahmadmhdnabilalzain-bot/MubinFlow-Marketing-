# Live run for the plan gap map (LEDGER 4kg), 2026-12-17

Tool: the order flow as it exists, `packages/e2e-agency` (one invented
Dubai coffee roaster, English and Arabic, site on 127.0.0.1): intake,
onboarding, strategy, calendar, two posts, post-production, the
client's release, publishing to the demonstration Instagram, Arabic
review, first report. No model call, no outside host, cost 0.

- `e2e-agency-run.txt`: `pnpm exec vitest run` in the package, five
  tests pass (about 90 s).
- `run-evidence.json`: the same run's stages, how each ran (driver,
  host, alone), stand-ins E2E-06 to E2E-10, the posts and the
  actions (both posts released by a person; two send-client-update
  actions refused).
- `coverage.md`: static test count per package.
- `planted-faults.txt`: each rule of `tools/master-plan-map.test.mjs`
  broken on a copy of the repository, shown failing, then restored
  and shown passing.

What the run changed in the map: row 1.1 and 3.3 (the default is level
1 and posts are released by the client, not by a standing release),
row 3.2 (the social run holds no sign-up or payment; the website flow
asks payment at step 9 of 15, read from docs/flow-map), row 6.2 and 15.P5 (runs only on a demonstration
platform), row 18.3.
