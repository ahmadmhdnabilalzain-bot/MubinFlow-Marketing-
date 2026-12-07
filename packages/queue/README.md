# @payroll/marketing-queue (phase 6, part Q)

Every agent run and every long job is a queued unit in the PostgreSQL
host, taken by any number of worker processes with a lease, fairly,
within each vendor's limits and each client's budget, and each client's
rows apart by rule of the database.

## What is here

| File | What it does |
|---|---|
| `sql/001_queue.sql` | units, round-robin memory, vendor limits, usage buckets, slow-down, budgets |
| `src/units.ts` | `enqueue` (a key held twice answers the first), `getUnit`, `unitsOf` |
| `src/claim.ts` | `claim`: caps, priority, round-robin by client; lapsed leases put back |
| `src/lease.ts` | `heartbeat`, `complete`, `fail`, `putBack`, `hold`, `releaseHeld` |
| `src/limits.ts` | limits as data, `reserve`/`refund`, `slowDown`, `whenFree` |
| `src/budget.ts` | a budget for each client and Gulf day: reserve, settle |
| `src/execute.ts` | one unit: budget, limits, handler, settle; `intervalBeat` |
| `src/worker.ts` | `workRound`, `runWorker` (any number of processes) |
| `src/agent-handler.ts` | the kind `agent-run` through the runner's port |
| `src/metered-session.ts` | the model provider's metered interface as a `ModelSession` |
| `src/choose-session.ts` | metered with a stored key, else the present way, and says which |
| `src/isolation.ts` | row-level rules, `asClient`, `asOperator` |
| `src/client-blobs.ts` | a client reaches only its own prefix in the object store |
| `src/sim/` | the load proof's day, workload and audit |
| `data/` | vendor limits and model prices, each with page and date |

## The promises, and where each is proved

- **One unit, one key.** `enqueue` with a key already held answers the
  unit holding it (`tests/queue.test.ts`).
- **Fair.** A cap on units running at once for each client and each
  kind (`QueueSettings.perClient`, `perKind`, `kinds`). Order: higher
  priority first (`PRIORITY.person` 6 over `normal` 3 over `background`
  1), then each client's first waiting unit before any client's second,
  then the client served longest ago. Caps are decided under one
  advisory lock, so they hold however many workers ask; the pick uses
  `for update skip locked`.
- **A dead worker's unit runs once more.** A lease lapses without
  heartbeats; the next claim puts the unit back (once; a second loss
  fails it with cause `lease-lost`). The lease carries a token: a late
  report from the first worker is refused. The repeat is safe where the
  work has an acts-once key, as the product's actions have.
- **A unit that would pass a limit is put back**, with its earliest
  time and the attempt not counted; it is never failed for that. A
  request larger than the limit alone is held for the operator.
- **A vendor's "slow down"** (429 or 529, or `retry-after`) halves the
  rate for ten minutes for each answer in that time (to a tenth) and
  pauses the key for the vendor's own `retry-after`.
- **A budget** for each client and day (millionths of a US dollar). A run
  reserves its ceiling before it starts; one that would pass the day is
  held, and the unit says `budget: ... waits for the operator`.
  `releaseHeld` lets it go after the operator raises the budget.
- **Each client apart.** `applyIsolation` turns on row-level security
  on every client table (the host's and the queue's). A session in
  `marketing_app` sees and writes only the client it bound; the
  operator role sees all (`tests/isolation.test.ts`: a session that
  tries to read, write, change or delete another client's rows gets
  nothing or an error). Files: `prefixedBlobs` refuses any reference
  outside `<client>/`.

## Vendor limits (`data/vendor-limits.json`)

From `https://platform.claude.com/docs/en/api/rate-limits`, read on
2026-12-07. The limits are for each organisation, by tier (Start,
Build, Scale), measured in requests, input tokens and output tokens a
minute for each model class; cache reads do not count towards input
tokens; the algorithm is a token bucket. The page lists no daily limit
for the Messages API and a monthly spend cap by tier. All 26 agents
name `claude-fable-5-2`, whose rows are stored for the three tiers.
Other vendors (media, platforms): not found in this unit's reading; a
vendor with no row is not limited and is listed by `limitsKnown` as
having no figure.

## The metered interface

Written from the provider's pages (addresses at the top of
`src/metered-session.ts`, read 2026-12-07). The key comes through the
Secrets port by a name the host chooses and goes out in the header
`x-api-key` with no word before it; `anthropic-version` is
`2026-10-21`, the value the pages' own examples show. Prompt caching:
`cache_control: {"type":"ephemeral"}` on the system block and the last
block of the newest message. Cost is the reply's `usage` times
`data/model-prices.json` (dated; a table older than 60 days makes a run
refuse). Not found on the pages: whether a long request not streamed
is refused for its length; the server tool type strings
(`web_search_20260318`, `web_fetch_20260318`) were read from a summary
and are for the live proof to confirm. With no key: `not-connected`
naming the secret; `chooseSession` then keeps the present way and says
so. One live proof is behind `MARKETING_QUEUE_LIVE=1` (the lead runs
it; it is not part of `npm run check`).

## Load proof

`pnpm --filter @payroll/marketing-queue proof [tier] [workers] [slots]
[existing] [fresh] [killHours]` runs a simulated day on the real queue
(in-process PostgreSQL), 200 existing and 50 new clients by default.
The numbers of the last run are in `PROOF.md`. The assumptions are in
`src/sim/model.ts` with their basis; they are assumptions because no
run record with a real duration exists yet.
