# Playbook: queues, refusals and limits

Verified: 2026-12-20

## Trigger

A request waits, is rejected, ends `failed` or `nsfw`, or the account's
limits slow a piece. The host submits the paid requests for you, within the
signed plan.

## Inputs

The request's status and error from the host, the asset row, the plan's
`after` order. The facts of the interface are in
[tools](../tools.md); each is dated.

## What the queue does

- A request is asynchronous: waiting (may be cancelled), in progress
  (cannot be cancelled), completed, failed, or refused by moderation
  [S31].
- Concurrency is the limit: how many requests process at once. Above it
  requests are accepted and wait; they start by themselves [judgment].
- The queue is bounded. When it is full a new request is rejected and
  nothing is created or charged [judgment].
- A failed or moderated request is not charged; a cancelled queued request
  is refunded [S31].
- A moderation refusal means the input or the output failed moderation;
  the rules differ by model [S31].

## Steps

1. Submit in the plan's order and no faster than the concurrency: anchors
   and stills first, because they gate the rest through `after`. Do not
   fill the queue with every film at once; a still refused would have
   wasted them [judgment]. Done when the first wave holds only assets
   with an empty `after`.
2. Track every accepted request until it ends. Do not resubmit a queued or
   running request; a duplicate is a second paid attempt. After an
   ambiguous timeout repeat the same request with the same idempotency
   key so no duplicate is created [judgment].
3. On a full queue: wait and resubmit with the same key; nothing was
   charged [judgment]. Tell the project manager when the delay moves the
   delivery date.
4. On a refusal for balance: stop; tell the Creative Director; no
   workaround.
5. On a blocked model or a server error: wait with backoff; if a model stays
   blocked past the
   day, record that the model was blocked and tell the Creative Director
   the same day. No switch of film model for a queue or an error.
6. On `nsfw`: read it as a signal that the input or output tripped
   moderation. Do not reword to evade it, do not split a prompt to slip
   through, and do not move the request to another model to bypass a
   refusal. Change the shot to remove the cause if the cause is plain (an
   exposed arm in a swim-wear brief; a real person's likeness); otherwise
   hold the asset and report to the Creative Director [judgment].
   Earlier filter observations are not a standing exemption [judgment].
7. Download the accepted outputs to the host's storage: files are kept seven
   days after the request finishes, then deleted [judgment].
8. Record the request id, the correlation id and the status in the asset's
   note for support [judgment].

## Choosing

- Batch by dependency level: many assets and low concurrency; tell the
  project manager a time, never a duration no page states.
- One at a time: a first asset whose acceptance decides the rest.
- Film model: the director names Muse Video 2 or Happy Wan for each shot,
  with the reason, before the first make; the other is used only if the
  director writes why the first result calls for it. Never automatic: no
  switch for a queue, an error or a refusal. A refused shot follows the coded
  road: one remake, two rewrites, then another shot. A model that is retired
  is replaced by plan amendment.
Near alternative: a second account to widen concurrency; never, since
the limits are the host's.

## Decision points

- Many assets, low concurrency: batch by dependency level and tell the
  project manager the time it will take; do not claim a duration that no
  page states (generation time per clip is not given on the pages read).
- A client's file as input: the host supplies a short-lived address.

## A model blocked or retired

A canary re-run after a model change is the agency's cost, never a client
line. Done when the re-run is logged against the agency.

## Time for a batch

Read when asked how long a batch will take. Count whole waves; never
divide minutes.

1. The batch is r requests. Count every output of a batch as a request.
2. Concurrency c: the number that process at once [judgment].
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

- Retrying a validation error unchanged [judgment].
- Submitting the whole plan at once and meeting 429.
- Rewording a refused prompt until it passes.
- Leaving accepted files on the interface past retention.

## Effort

Minutes per event; the discipline is the point.
