# Playbook: queues, refusals and limits

Verified: 2026-12-06

## Trigger

A request waits, is rejected, ends `failed` or `nsfw`, or the account's
limits slow a piece. The interface is Higgsfield's; the host submits the
paid requests for you, within the signed plan.

## Inputs

The request's status and error from the host, the asset row, the plan's
`after` order. The facts of the interface are in
[tools](../tools.md); each is dated.

## What the interface does

- A request is asynchronous. States: `queued` (waiting, may be cancelled),
  `in_progress` (cannot be cancelled), `completed`, `failed`, `nsfw`,
  `canceled` [S15].
- Concurrency is the limit: how many requests process at once, per
  account and for some models per model. Above it requests are accepted
  and wait; they start by themselves [S17][S18].
- The queue is bounded, a multiple of the concurrency, and each output of a
  batch counts. When full, a new request is rejected with 429
  `account_queue_full` and a `Retry-After`; nothing is created or charged
  [S17].
- Other codes: 400 invalid input; 401 credentials; 403 insufficient
  balance; 404 model not found for this account; 409 still running; 422
  validation or an idempotency key reused with different parameters; 423
  model temporarily blocked; 500 and 503 retry with backoff [S16].
- `failed` and `nsfw` requests are not charged and any reserved amount is
  refunded; a cancelled queued request is refunded [S16][S19].
- The `nsfw` status means the input or the output failed moderation; the
  rules differ by model [S21].

## Steps

1. Submit in the plan's order and no faster than the concurrency: anchors
   and stills first, because they gate the rest through `after`. Do not
   fill the queue with every film at once; a still refused would have
   wasted them [S18][judgment]. Done when the first wave holds only assets
   with an empty `after`.
2. Track every accepted request until it ends. Do not resubmit a queued or
   running request; a duplicate is a second paid attempt. After an
   ambiguous timeout repeat the same request with the same idempotency
   key so no duplicate is created [S16].
3. On 429 `account_queue_full`: wait the `Retry-After` and resubmit with
   the same key; nothing was charged [S17]. Tell the project manager when
   the delay moves the delivery date.
4. On 403 balance: stop; the managing director settles it (4gi), by
   the owner's standing rules; no workaround.
5. On 423 or 503: wait with backoff; if a model stays blocked past the
   day, use the plan's named fall-back and record that the model was
   blocked. A 404 (model not found for this account) is not a wait: the
   account does not offer it, so go to the fall-back at once. Write the
   fall-back's prompt for its own guide; a prompt does not carry between
   models [S23]. Tell the Creative Director the same day if the
   fall-back is not named in the signed plan.
6. On `nsfw`: read it as a signal that the input or output tripped
   moderation. Do not reword to evade it, do not split a prompt to slip
   through, and do not move the request to another model to bypass a
   refusal. Change the shot to remove the cause if the cause is plain (an
   exposed arm in a swim-wear brief; a real person's likeness); otherwise
   hold the asset and report to the Creative Director [judgment].
   Earlier filter observations are not a standing exemption [S23].
7. Download the accepted outputs to the host's storage: files are kept seven
   days after the request finishes, then deleted [S19].
8. Record the request id, the correlation id and the status in the asset's
   note for support [S16].

## Choosing

- Batch by dependency level: many assets and low concurrency; tell the
  project manager a time, never a duration no page states.
- One at a time: a first asset whose acceptance decides the rest.
- Another model: only where the plan names the fall-back, and a model
  that is blocked or retired is replaced by plan amendment.
Near alternative: a second account to widen concurrency; never, since
the limits are the host's.

## Decision points

- Many assets, low concurrency: batch by dependency level and tell the
  project manager the time it will take; do not claim a duration that no
  page states (generation time per clip is not given on the pages read).
- A client's file as input: the host supplies a short-lived address;
  accepted types are JPEG, PNG, WebP, GIF, WAV and MP4 [S20].
- Training: an account setting can exclude inputs and outputs from
  Higgsfield's model training; confirm it is on before a client's pictures
  are sent [S22]. That setting is the agency's, not yours.

## A model blocked, retired or dearer

Words: "retired", "old version", "premium", "prepayment".

1. The managing director settles a version premium or a prepayment
   credit by the owner's standing rules (4gi). Send one line: the
   model, the figure, the date. Done when the answer is on the plan.
2. The client's authorised user gives the client's approvals (a
   changed look, a changed date); the managing director settles what
   the agency pays.
3. A canary re-run after a model change is the agency's cost, never a
   client line. Done when the re-run is logged against the agency.

## Time for a batch

Read when asked how long a batch will take. Count whole waves; never
divide minutes.

1. The batch is r requests. Count every output of a batch as a request.
2. Concurrency c: the number that process at once [S17][S18].
3. Rounds = ceil(r / c), never a fraction: a wave ends when its slowest
   request ends, and the next wave starts then.
4. Time = rounds x the slowest request's time in a wave. Take that time
   from a measured run or the host's estimate with its date [unverified];
   no page states a generation time.
5. Reruns: a failed request joins the next wave. Add the expected reruns
   to r (r x the failure share, rounded up to a whole request), then
   recompute rounds on that new total. A rerun can add a whole wave.
6. Report whole waves and then minutes: "3 waves of 8 minutes: 24
   minutes". Show the wrong shortcut beside it: total request-minutes
   divided by c gives a fraction of a wave that no queue can run.

Worked case (fictional bakery, numbers chosen for the case): r = 26
requests, c = 8, slowest request 6 minutes. Rounds = ceil(26 / 8) = 4,
time = 4 x 6 = 24 minutes. Shortcut: 26 x 6 / 8 = 19.5 minutes: wrong,
the last wave holds 2 requests and still takes 6. With a rerun
allowance of 2 failures: r = 28, rounds = ceil(28 / 8) = 4, still 24
minutes. With 7 failures: r = 33, rounds = 5, 30 minutes. Check: the
rounds times c must reach r, and one wave fewer must not.

## Quality gate

A batch time is whole waves with reruns; no request resubmitted while
pending; every failure has a recorded status;
no moderation refusal worked around; outputs saved within seven days.

## Output

A note on each asset with request id, status and what was done.

## Failure modes

- Retrying a validation error unchanged [S16].
- Submitting the whole plan at once and meeting 429.
- Rewording a refused prompt until it passes.
- Leaving accepted files on the interface past retention.

## Effort

Minutes per event; the discipline is the point.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
