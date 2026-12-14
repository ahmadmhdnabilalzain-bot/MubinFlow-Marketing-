# Limits and queueing

Verified: 2026-12-14

Read this when planning many generations at once or handling a 429.

## How limits work

- The main limit is concurrency: how many requests may process at the
  same moment. It depends on the account and the model; the console
  shows the figures for the account and is the authority [S8].
- Requests above concurrency are still accepted: they return a
  `request_id` with status `queued` and start automatically when a
  running request ends [S8].
- The queue is bounded: a multiple of the account's concurrency, and
  each output of a batch counts separately [S8].
- A full queue gives 429 with a `Retry-After` header and a body
  `{"detail":{"code":"account_queue_full","retryable":true,"limit":
  40,"retry_after_seconds":30}}` (the numbers are the page's example).
  Nothing is created or charged [S8].
- Some models carry their own limits; the pages do not list them, so
  read the console [S8].
- Non-generation endpoints reject rather than queue. The one named:
  `POST /v1/custom-references`, limited by the number of Soul ID
  trainings at once; the example body says a maximum of 2 [S8].
- Successful responses carry no rate-limit headers of remaining
  capacity [S8]. Track your own in-flight count.

## Client design

1. Cap submissions with a semaphore sized below the queue limit; keep
   the queue short [S8].
2. Track every accepted `request_id` to a terminal state [S8].
3. On 429 wait the header's seconds, then resubmit with the same
   `Idempotency-Key` (a fresh key could double a job that had in fact
   been accepted) [S8][S11].
4. Add jitter; no tight retry loops [S8].
5. Keep polling off the submission pool [S8].
6. For a planned traffic rise tell Higgsfield first (its Discord is
   the channel the page names) and ask about capacity (enterprise
   pages: capacity and concurrency) [S8].

## Batch planning

A batch of N film variants is N queue slots. Work out wall time as
`ceil(N / concurrency) x per-job minutes` and measure the per-job
minutes yourself; the pages give none [judgment]. When the client
deadline is tight, cut the number of variants and start the longest
jobs first; do not drop to a cheaper tier (4db; choosing-a-model.md).

## Codes to handle (re-read 2026-12-14)

Polling cadence and status codes are in [API lifecycle](api-lifecycle.md).
Beyond them, from the vendor's rate-limit page [S14606]:

- A brief `503` with `code: admission_control_unavailable` and
  `retryable: true` means the queue could not take the job: retry
  with backoff and the same idempotency key.
- The queue `429` is coded `account_queue_full`; the Soul ID training
  limit answers with a plain `detail` string and no code, so parse
  both shapes.
- Polling is the recovery path; a webhook is the primary signal.

## Choosing

- Submit all at once or a pool: a pool sized to the account's
  concurrency when a client film has more than a handful of variants;
  all at once only for a single clip, where the queue cannot fill.
- Poll or webhook: webhook for any job that runs minutes and for the
  agency's batch runs; poll only for a single interactive test, and
  keep a slow poll as the back-stop when a webhook is missed.
- Wait or buy capacity: wait for the queue on one client's month;
  ask Higgsfield about capacity only when the agency's own steady
  volume keeps the queue above half of its limit (the owner decides
  on any spend).
- Retry the same key or a new one: same key after a `429`, `503` or
  timeout; a new key only when the job was `failed` and the prompt
  changed.

## Failure modes

- Queue-full storms after a retry loop without backoff: add jitter and
  a semaphore.
- Duplicate jobs after a lost reply: a missing idempotency key.
- A "stuck" job that is only queued behind the account's own work:
  look at the in-flight count before blaming the platform.
