# Job folders: a folder per client, a sub-folder per job

LEDGER 4ki (read with 4kf, 4kg, 4kh). Written by the worker
`w-job-folders`; the lead reviews.

## What exists today

- The Store (`packages/marketing/src/marketing/ports/store.ts`) keeps
  records by client (`MarketingClientId`, a slug such as
  `rimal-cafe-9f5f12`), in named collections (`collections.ts`). A
  collection is create-only or replaceable, and has a key.
- `MarketingServiceOrder` is one order of a service (website, logo,
  profile). `MarketingTask`, `MarketingAgentRun`, `MarketingStoredDocument`,
  `MarketingMediaAsset` and `MarketingCostEntry` tie to a client, not to
  an order. Nothing carries a number a person can read.
- Sign-up (`packages/signup`) makes the client through
  `Book.newClient`: an account row and the accepted terms.
- Both hosts reuse one decision-maker: the file host replays its
  journal through the in-memory Store; the Postgres host has its own
  `rules.ts` and `store-ops.ts` that copy the same rules.
- `org/step-record.json` (branch `claude/w-website-flow`) lays out one
  record per step and review round: points, answers, returns, who
  closed what.

## What is added

**Numbers.** A client gets `C-0042` at sign-up; each request is a job
`C-0042-J007`. Internal ids stay as they are. The client number comes
from `client-number`, a create-only registry kept once under the
operator's own client (`supplier.issuer`); the next number is taken in a
transaction there, and a row is never removed, so a number is never
given twice. A job number is the next free number under the client's
folder, taken in a transaction on that client; `job` is create-only.

**Collections** (all in `marketing-product-job.ts`):
`client-number` (registry), `order-file` (one record per version of
the shared order file, LEDGER 4kh, with links to its sections),
`client-file` (the client's number and
whether its folder is strict), `job` (number, kind, title, order,
who opened it), `job-history` (append-only events), `step-record`
(the `org/step-record.json` shape, with `orderFileVersion`: the
version every agent read), `job-review`, `job-test`.

**The job.** `MarketingServiceOrder` gains `jobNumber` and `title`.
`task`, `agent-run`, `document`, `media-asset` and `cost-entry` gain an
optional `jobNumber` (the media asset already had `job`, a media job,
hence the name). Step records, reviews and test runs require one. A
stored document under a job is keyed `j:<job>/artifact/period/key/vN`,
so two websites of one client do not collide.

**The rule** (`ports/job-rule.ts`, written once, called by both
Stores on every write of those nine collections): a record that names a
job names one the client holds; and when the client's folder is
strict, a new record of those collections that names none is refused
(`invalid-record`). A client from before folders has no folder record
and is not touched ("optional where old data has none").

**The history.** `services/job.ts`. One event per happening: opened,
step-started, point-raised, point-answered, point-closed, step-closed,
version-saved, review-filed, test-run, cost, sign-off, client-approval,
delivered, closed. Each has a running number, a time, who (agent,
person or client) and what. An event is written in the same
transaction as the record it is about, never earlier in time than the
last one, and never after `closed`. Functions: `marketingOpenJob`,
`marketingLogEvent`, `marketingStartStep`, `marketingRaisePoint`,
`marketingAnswerPoint`, `marketingClosePoint` (a blocker is answered
before it closes), `marketingCloseStep` (refused while a blocker is
open), `marketingSaveVersion`, `marketingFileReview`,
`marketingFileTest`, `marketingFileCost`.

**The folder.** `services/job-folder.ts` makes a tree of paths and
contents from the Store alone, so every host gives the same one:
`marketingJobFolder` and `marketingClientFolder`. Keys are sorted, so
a record reads the same on every host and after a restart (the live
run found this: the file journal sorts keys, the memory Store does
not). Layout, under `clients/C-0042/`: `profile.json`,
`jobs/<job>-<kind>/` with `job.json`, `order-file/` (the order and the
latest version of each onboarding document), `order-file/vN/` for every version,
`steps/<step>/vN/`,
`steps/<step>/record.json` (and `tasks.json`), `reviews/`, `tests/`,
`media/`, `costs.json`, `history.jsonl`. The file host writes it to
disk (`writeClientFolder`); the Postgres host gives the same tree from
its tables (`pgClientFolder`).

**Sign-up.** `Book.newClient` takes the registry client and `strict`,
gives the number and creates the folder record; `complete` returns the
number. `createFlow` takes `strictJobs` (default off).

## Why

- A registry and per-client transactions reuse the Store's existing
  guarantees (create-only, one writer per client) on both hosts. No new
  Store operation, no new table, no new dependency.
- One rule function, called from both Stores, keeps the hosts alike.
- The tree is derived, not stored twice: the Store stays the record.

## Not done, and to decide

- **Strict by default.** Opening a job in the monthly flow is the step
  that flips `strictJobs` to on. A strict client refuses tasks, documents and
  costs without a job. The monthly flow (orchestrator, billing,
  media) does not open jobs yet, so `strictJobs` is off in sign-up
  until it does (a monthly plan could be one job a month). The lead
  decides when to flip it.
- **Billing opens the job (done).** `marketingOrderEstimate` creates
  the order and its job in one transaction (`marketingOpenJobIn`, then
  the order with `jobNumber` and `title`): both are kept or neither, so
  a crash leaves nothing half made, and a retry finds the order and
  opens no second job. A client with no folder record (from before
  folders) gets its order with no job, as before. The job opens at the
  estimate, so a client who never pays still holds a job for it.
- **The purchase is the fact (done).** `marketingScopeOf` sets
  `website` from the store: true when the client holds a website order
  that is paid, working, delivered or closed; estimated, inquiry and
  refunded orders do not count. There is no host flag.
- **To flip strict on:** the monthly flow must open a job (one a
  month) for its tasks, documents and costs; then pass `strictJobs:
  true` in `createFlow`. Nothing else changes.
- A job's step name is the document's artifact id; a task's `step` is
  a finer name and appears under its artifact in `tasks.json`.
- Number and folder are made in two writes (registry, then folder
  record); a crash between leaves a client without a folder, not a
  reused number. A repair is a later unit.
- The order file's contents are owned by `w-website-flow`; this unit
  only reserves `order-file/` and files the onboarding documents.
- The history is read page by page (1000 events) to find the last
  one; fine until a job has tens of thousands of events.
