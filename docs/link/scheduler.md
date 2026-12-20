# The scheduler: timed work that runs by itself

LEDGER 4qp, 4qt, 4qz. Nothing in an order waits on a person from our
side. One entry point takes every client's timed work forward each time
it runs.

## What one run does, for every client

1. **Follow-up tick** (`marketingFollowUpTick`): queues the 30- and
   90-day "no host yet" reminders once each, and files the queueing as
   the system's own event on the job.
2. **Live checks** (`runAutoLiveCheck`): for each job with a domain, runs
   the check when it is due on its retry schedule (10 min, 30 min, 2 h,
   6 h, 1 day, 1 day, 2 days, 2 days, 3 days, 3 days). A check not yet
   due is skipped; a passed check is never run again; a spent schedule
   tells the client once that we are still waiting. A pass tells the
   client once, in English and Arabic.
3. **Send**: every queued client message is handed to the send channel,
   to the client's sign-in e-mail (the sign-up record's address), once.
   The hand-over is filed as a `<id>/sent` message record plus a job
   event by `{kind: "system"}`. A client with no e-mail yet keeps the
   message queued for the next run.

Running it twice in a row sends and files nothing the second time. Its
state is the store (reminders, sent records, job history) and the
`live-state` records kept beside it.

## How often

Every **10 minutes**. That is the first live-check wait; reminders are
daily work and only need the run to happen at least once a day. A run
takes a few seconds per client. Two runs at once are safe for reminders
and messages (the store refuses a second record of the same id); to
avoid a duplicate live check, run it from one place at a time.

## Entry points

- `tools/scheduler-tick.mjs <host folder> [--builds dir] [--host-ip ip]`
  runs one pass and prints a JSON report. Call it from cron, a platform
  cron job or a systemd timer:
  `*/10 * * * * node --import tsx tools/scheduler-tick.mjs /srv/host`.
- `runScheduler(deps)` in `packages/site-deploy` is the function; the
  service (`createService({ timed })`) can call it for each client on
  its own tick instead.

## What it needs

- The **host folder** (or the production store behind the same ports).
- The **builds folder** (`MARKETING_BUILDS_DIR`, default `builds`): the
  delivered build each live check compares the live site against.
- **Outbound HTTPS** to the clients' domains and DNS lookups.
- The host's **A record** the site must point at (`--host-ip`).
- A **send channel**. The port is `MarketingSendChannel` (`send` is
  idempotent by message id). Provided: a test double
  (`marketingMemoryChannel`) and a development transport
  (`marketingFolderChannel`: one text file per message in an outbox
  folder, nothing is sent). **A real e-mail transport is not built**:
  production needs one more implementation of the port over the mail
  provider, chosen by the host. Until then the outbox folder fills and
  no client is contacted.

## Rules kept by tests

- Reminders queue once and reach the channel once; a due check runs, a
  not-due one does not; a pass notifies once (`site-deploy`
  `tests/scheduler.test.ts`, `marketing` `tests/marketing/client-send`).
- Every action is filed with a system actor; no person actor.
- A planted `next: "operator"` fallback is caught by the scan, and the
  sources of the service, site deploy and the scheduler are clean.

Live run: `docs/verification/scheduler-run.txt`
(`node --import tsx tools/scheduler-scenario.mjs`).

## Order rules (4rg, 4rm)

With `--orders <dir>` (`<dir>/<client>/order.json`, the flow's own order
file) the scheduler reads each order through the real website-order
flow: the step and when the order arrived at it (the order job's
record), paid and the job from the order file, the revision rounds and
the approval from the store.

- A client step waits: one reminder every 24 hours, before and after
  payment. The worker's order job sends no reminder and parks nothing.
- 30 silent days after payment: the order's record is marked `closed`
  (the order job runs no further step), the job is filed `closed` by
  `{kind: "system"}` (the client's app then shows the order as closed
  with the new-order line), no refund, one closing note.
- 7 days after the second round with no approval: one note asks for the
  issue, filed for the `account-director` seat.
- The worker's own stage notes (`client-message` records) are handed to
  the channel once each too.

Live run: `docs/verification/w-e3-run.txt`
(`node --import tsx tools/w-e3-scenario.fixture.mjs`).
