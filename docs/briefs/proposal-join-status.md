# Proposal and prices join: test status

Branch `claude/proposal-prices-join`. One full run of
`pnpm -r --workspace-concurrency=1 --no-bail --if-present test`.

Passing: every package except the three below.

- `packages/road` `tests/leaders.test.ts` (one test): the study with
  Meta on from the start no longer stops at the dossier. It fails the
  same way on `claude/optimistic-curie-ohnre9` before this join.
- `packages/e2e-agency`: failed in that run for want of the Arabic box
  on its sample client; fixed after (`considerArabic: true`).
- `apps/web` `tests/e2e/*` (browser tests): the Next.js development
  server did not serve in this container (a Turbopack build error on a
  fixture path in `packages/marketing/src/marketing/memory/seed.ts`,
  and every page then answered without a sign-in). Not run to a
  result here; the web unit tests (`render`, `shown`, `plain-words`,
  `message-keys`) pass.
