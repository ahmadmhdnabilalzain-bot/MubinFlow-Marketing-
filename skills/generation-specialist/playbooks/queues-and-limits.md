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
4. On 403 balance: stop; the owner or operator adds funds; no workaround.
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

## Decision points

- Many assets, low concurrency: batch by dependency level and tell the
  project manager the time it will take; do not claim a duration that no
  page states (generation time per clip is not given on the pages read).
- A client's file as input: the host supplies a short-lived address;
  accepted types are JPEG, PNG, WebP, GIF, WAV and MP4 [S20].
- Training: an account setting can exclude inputs and outputs from
  Higgsfield's model training; confirm it is on before a client's pictures
  are sent [S22]. That setting is the owner's, not yours.

## Quality gate

No request resubmitted while pending; every failure has a recorded status;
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
