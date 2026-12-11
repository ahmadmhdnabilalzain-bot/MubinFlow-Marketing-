# Load test: thirty clients at once (LT1)

Free test, no paid call. `packages/worker-service/tests/load-30.test.ts`
(run with `LOAD_TEST=1`; helpers `load-kit.ts`, `load-report.ts`).
Run read: 2026-12-11, one run, seed 20261211.

## What was driven

The production host (`host-prod`): its queue, one queue worker, one
worker service and the orchestrator, over an in-process PostgreSQL
(PGlite). The model is a stand-in: it waits 20 to 90 virtual seconds
(mean of two draws, mean 55 s), then submits the pilot's scripted
documents through the real tool host, so every document passes its
schema. The clock runs 400 times fast. Thirty fictional clients were
set up with the same records a sign-up writes, and their person steps
(client approvals, access list, one plan approval) were answered at
once, as soon as they were open.

Settings: 4 queue slots, 1 service process (`inAll` 12, `perClient` 6:
the defaults).

## Not reached: the content calendar

No client reached `content-calendar`. Each made 73 agent runs and
every step the system offered, then stopped with nothing waiting for a
person. All inputs the lifecycle lists for the calendar existed
(content-pillars, marketing-strategy, brand-guidelines). The cause is
not found; two candidates, neither checked: RF1 (the engine reading of
the new `needsWhen` shape, unmerged on this base), or a calendar field
the stand-in does not supply. The figures below are therefore for
onboarding as far as the system goes, "intake to last run".

## Results (virtual time unless said)

- 2,191 agent runs, all done; 0 failed, 0 run twice, 0 lease lost, 0
  retried. 52 agent-run units were `held` (the daily budget; not
  looked into). 4,061 `due-action` units ran besides.
- Most inside the model at once: 4 (the slot count).
- Intake to last run per client: 1,123 minutes (fastest), 4,092 (p50),
  4,607 (p95). Whole run: 4,637 minutes.
- Queue wait of an agent run: p50 264 s, p95 1,402 s, longest 3,277 s.
- Slowest step: not a model step (each model run is 53 to 59 s on
  average, 74 to 89 s at worst, for every artifact). The slow part is
  waiting for a slot; see below.
- Service waits (daily limit, held, all steps in use): none recorded.

Read these with care: at 400 times fast, 1 real millisecond of store
time counts as 0.4 virtual seconds. The run took 816 real seconds; the
model sleeps account for about 75 of them. If the model were the only
cost, 2,191 runs on 4 slots would take 500 virtual minutes, not
4,637. So the figures show the store and host overhead, not the model:
the real ceiling with a live model is set by the slots and the
vendor's limits (below), and the overhead is a floor to remove.

## Bottlenecks, cause, proposed fix

1. **Store reads, about 325 queries per agent run.** 713,259 queries
   in all; 430,963 are `select key, version, ...` (list reads) and
   186,263 `select version, record`. Together 1,000 of the 1,310 s
   spent in the store. Cause: each tick, each walk and each tool call
   re-reads the client's collections. Fix: read a client's work once
   per walk and pass it down; index and cache collection lists by
   `(client, collection, version)`. Test: queries per run under 60 on
   this same test.
2. **Transactions: 30,290, 318 s, longest 336 ms.** Each document
   write is one. PGlite has one connection, so everything queues
   behind it; a real PostgreSQL pool will do better, but the count
   is real. Fix: measure again on a real pool before changing code.
3. **Four queue slots against a service that allows twelve.** The
   service lets 12 steps run at once, the worker runs 4: queue wait
   p95 is 23 minutes. Fix: size slots from the vendor limit (below)
   and run more than one worker process; keep `inAll` equal to the
   total of slots.
4. **`due-action` units: 4,061, about two for each agent run.**
   `runDue` puts one for every client each tick-minute whether or not
   anything is due. Fix: put a unit only for a client with an action
   whose time has come.
5. **One tick walks 30 clients one after another** (`perClient` reads
   work for each client in series before any walk). 131 ticks in the
   run. Fix: read the clients' work in parallel, 6 at a time.
6. **The store's peak was 60 queries in flight** (the host's pool
   would have to hold that many). Check the pool size in production.

## Vendor limits at 30 clients

Read 2026-12-11 from each vendor's own page.

- **Anthropic** (`platform.claude.com/docs/en/api/rate-limits`): Fable
  5.2, Start tier: 4,000 requests, 500,000 input and 100,000 output
  tokens a minute (the repo's `vendor-limits.json` also holds Build
  and Scale). One run asks for 40,000 input and 12,000 output tokens
  (`RUN_PLAN`). Runs of 55 s: each slot is 1.1 runs a minute, so 8
  slots is 8.7 runs a minute: 349,000 input and 105,000 output
  tokens: the **output limit of Start binds at about 8 slots**, the
  input at about 11. The page adds a ramp limit: a sharp rise in use
  can be refused even under the limits. With 30 clients in their
  first day, the Build tier (300,000 output) holds about 27 slots.
- **Higgsfield** (`docs.higgsfield.ai/docs/concepts/rate-limits`,
  `.../enterprise/capacity`): the limit is concurrency, per account
  and per model, shown in the console, not published as a number.
  Requests above it queue, up to a multiple of the concurrency, then
  `429 account_queue_full`. At 30 clients the queue is the first
  thing to fill; the worker must hold a semaphore at the console's
  figure.
- **ElevenLabs** (`elevenlabs.io/docs/help-center/technical/
  how-many-text-to-speech-requests-can-i-make-and-can-i-increase-it`,
  read through a search result; the docs page itself sat behind a
  sign-in for our reader): concurrent requests by plan: Pro 20 (Flash
  and Turbo) and 10 (others), Scale and Business 30 and 15. Over it:
  `429 too_many_concurrent_requests`.
- **Google** (`ai.google.dev/gemini-api/docs/rate-limits`): limits are
  per project and per model, shown in AI Studio, not published as
  fixed numbers; our reader could not load the page, so no figure is
  claimed here. Read the project's own table before sizing.

None of these four was reached in the test (no vendor was called). The
first to bind in production is Anthropic output tokens on the Start
tier.

## Not done

- The calendar (above).
- The 52 held units were not looked into.
- One real PostgreSQL pool run, to separate PGlite's single connection
  from the product's own cost.
