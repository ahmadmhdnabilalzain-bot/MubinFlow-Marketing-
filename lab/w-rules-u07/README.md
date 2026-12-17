# Live run, unit U07 (LEDGER 4mx), 2026-12-17

No paid call. Cost: USD 0.

- `site-bar-run.json`, `site-check-problems.txt`: the real bar CLI
  (`tools/site-bar-check.mjs`) on a served internal page; the 4el gate
  function stopped it on two failed checks (voids, canvas).
- `rules-u07-run.txt`: the exam-index, stretch-paper and leak checks.
- 4gd: `packages/e2e-agency` full run (about 95 s, real host and agents'
  records): both held posts released by the client and done, no queue
  item waiting, no action stored, held, leased or awaiting, none
  cancelled or refused for want of a reply.
- 4ez step 9: `packages/social-chain` full chain run, generated seconds
  exceed film seconds for every piece.

Planted faults (each failed, then removed, then passed):
- 4ej: accent fill in the shipped ink wordmark: 3 tests failed.
- 4eu: `org/gate.json` set to open: 3 tests failed.
- 4gd: the client's release decision removed in `e2e-agency/src/run.ts`:
  the 4gd test failed (2 actions left held).
- 4ez: `takesFor` in spec-cost returned 1: the extra-takes test failed.
- 4el, 4iq: `FAIL` no longer counted in `siteCheckProblems`: 2 tests
  failed.
