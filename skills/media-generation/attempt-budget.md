# The attempt budget

Read first. Every other file assumes this rule. Two words are used
strictly in this pack:

- A **piece** is one deliverable slot of the plan: one picture, one
  clip, one voice track, one music track, one reference set.
- A **step** is one kind of paid call inside a piece: a still that
  will be animated; the animation; an edit; an upscale.

## The rule

Each step may be attempted twice at most, and a piece's total actual
cost may not pass twice its estimate, whichever bites first. The
engine refuses a third attempt. Two paid makes of a take are the
ceiling (4k): no seat allows a third, not the managing director
either. The agent never asks a provider for a third, never splits a
piece to reset a count, and never uses another tool to hide a retry.
Why the cap exists, and the cost rule, are in the product, not here.

## Steps are fixed before money moves

The request sheet's header (request-sheet.md) lists every step of
the piece, including any edit, extend, upscale or section repair
the agent plans, and the worst-case number of paid calls (two per
step). A step not in the header cannot be added later. In particular
nothing may be added after a failed second attempt: after a failure
the only moves are fallbacks that need no paid call, or a step the
header already holds, or stop (fallbacks.md).

- A reference set is a piece whose header states how many images it
  holds; each image is a step.
- A voice track is one step: one request for the whole script, so
  one voice, one model, one read. Only a script longer than the
  model's character limit is split; every part is then a declared
  step, on the same model, using the provider's continuity fields
  (previous and next text, previous request ids) [S9]. A rewritten
  script is attempt 2 of the same step, never a new step. A change
  of model applies to the whole track and is attempt 2.
- A batch is always 1. Never ask for four outputs.
- A fallback shot or another route for the same piece draws on the
  same piece's ceiling and gets no fresh budget; steps already spent
  stay spent.
- Splitting a piece into two to gain attempts is not allowed; the
  plan decides the pieces.

## When the brief gives no estimate

Stop and ask the host for the piece's estimate. Do not guess one,
and do not make the first call. Say on the sheet that the call was
held for the estimate.

## What counts

Every paid call that produces or changes a piece's media counts as
an attempt of its step: generate, edit, extend, restyle, upscale,
inpaint, repair a section, a test line for a voice, training a
character or a reference set. A call that completes and is poor is
charged by the host's meter: spent even if the file is thrown
away. A completed call that is never opened is still spent: judge it
before anything else is submitted.

What does not count:

- A call the host's meter shows as `failed` or `nsfw` is not charged
  and any reserved amount is refunded; a request cancelled while
  queued is refunded; a full queue creates and charges nothing.
  Whether a provider charges for a failed call is the host's record:
  ask the host before assuming it is free. [judgment]
- Choosing a voice from the free library previews. A paid test line
  counts.
- Transcribing or measuring a result. The product's analysis does
  that, not the agent, and it is not an attempt.

Record every failed or refused call on the sheet. After two calls
that end `failed` or refused on one step (not charged), stop and
`escalate` to your manager, who passes it to the managing director;
do not submit a third time. Never reword to slip
past moderation: circumventing filters breaks the provider's terms.

Statuses are queued, in_progress, completed, failed, nsfw and
canceled; cancel only while queued.

## Before the first call

Read the estimate: the code returns an estimate for the exact request
before it runs (`packages/media-gen`). Use it to compare two models that serve a
shot equally; take
the cheaper. For speech the cost arrives with the response, not
before [judgment]: keep the text short and settle the script first.

## Idempotency: a repeated call is not a new attempt

Send one idempotency key on every generation call.

- One unique key per intended generation; keep it until the first
  response arrives. Attempt 2 always takes a new key.
- If the response is lost, repeat the same request with the same
  key: the original request is returned and nothing new is started or
  charged. A replay may still say `queued` although the request has
  finished: read the status for the real state and output.
- On a full queue, wait as told and submit again with the same key.
- Reuse a key only when the request is unchanged. The same key with a
  changed body is refused; do not answer by minting a new key:
  decide whether it was a bug or a deliberate new attempt.
- A finished request keeps its identity; a replay does not restart it.

## Retention: save at once

A provider keeps a finished file for a limited time, and its URL
stops working at `expires_at`. Read `expires_at` from the status
response and save the accepted file to the product's store at once.

## The record

One sheet per piece, kept even when attempt 1 is accepted
(request-sheet.md). Without it attempt 2 may not be made: the one
change cannot be named.

## What the client is told

Nothing about attempts. Only the outcome, and if a piece changes
route the plain words in fallbacks.md.

## Failure modes

- Treating "two attempts" as "two per prompt" or "two per file".
- Spending the second attempt on a hunch: name the cause first.
- "A few extras to choose from".
- Retrying an ambiguous network failure with a new key.
- Adding a repair step after the second attempt failed.

## Choosing

- Two models serve a shot equally: compare their estimates and take the
  cheaper; the estimate is free and counts as no attempt.
- First attempt fails one named check: spend attempt 2 on the one change
  (second-attempt.md). Fails for two independent causes: stop; a retry
  would be a guess.
- Response lost on the network: repeat with the same key; a new key is a
  new, charged attempt.
- A script longer than the model limit: declare every part as a step in the
  header before the first call; adding a part later is not allowed.
