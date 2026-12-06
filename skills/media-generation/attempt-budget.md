# The attempt budget

Read first. Every other file assumes this rule.

## The rule

Each generated component may be attempted twice at most. A component
is one deliverable asset: one still, one clip, one voice track, one
sound effect, one music track. A piece of work made of five clips and
a voice-over is six components with six budgets. [judgment]

The owner's reason: the client's payment covers the provider's actual
cost of the pieces plus a margin, and the margin is the only cushion
for a bad first result. A third attempt spends the cushion and then
the profit. The engine refuses a third. Only the operator may decide
to allow one, with the reason written down. The agent never asks a
provider for a third, never splits a component so as to reset the
count, and never wraps a retry in a different tool to hide it.

## What counts as an attempt

- Every paid call for the same component counts: the first request
  and each retry, whatever you changed.
- A call the provider ends as `failed` or `nsfw` is not charged, and
  a reserved amount is refunded [S11][S12]. It
  is not a spent attempt for the budget, but write it on the sheet.
  Ask the engine whether it counts before resubmitting. [judgment]
- A call that completes and is poor is charged [S12]. It is a spent
  attempt even if you throw the file away.
- A call that completes and you never open is still spent. Always
  judge it before anything else is submitted.
- A batch is as many paid outputs as its size. Soul takes a batch of
  1 or 4 [S21]. Ask for 1. A batch of 4 is not "one attempt with four
  choices" unless the engine says so. [judgment]
- Cancelling a queued request is refunded [S11]. Cancel only while
  it is queued; once running it will be charged on completion.
- Resubmitting the same body after a network error can create a
  second paid job. Send an `Idempotency-Key` on every submission so a
  repeat of the same call is recognised as the same call [S10].
  Read the status of the first request before submitting again.

## Queues

Above the account's concurrency limit, requests are accepted and
queue; a full queue returns `429` and creates and charges nothing
[S31]. A `429` is not an attempt: wait, then submit once.

## Repeated refusals

A second `nsfw` on the same component means the request or its input
touches something the provider refuses. Do not reword to slip past
moderation: circumventing filters breaks the provider's terms [S29].
Stop, record the refusal and take the fallback (fallbacks.md).

## Before the first call: the estimate

Higgsfield can estimate a call before it runs: the same body, posted
to the same model path under `/estimate` [S11]. The product holds
prices and the cost rule. The agent reads the estimate only to
choose between two models that serve the shot equally well: take the
cheaper one. Speech and sound requests report their cost in the
response, so there is no estimate before the first call; keep the
text short and the length fixed. [judgment]

## The record to keep

For every component keep a request sheet (request-sheet.md). It holds
the attempt number, the exact body sent, the request id, the
provider status, the analysis inputs received, the verdict and the
single change made. Keep it even when the first attempt is accepted.
Without the sheet the second attempt may not be made: the one change
cannot be named. [judgment]

## Downloading

Generated files are kept at the provider for a minimum of seven days
[S12][S30]. Save the accepted file to the product's store at once; an
unsaved result that expires is a spent attempt with nothing to show.
A request can be deleted at the provider with its files, prompt and
parameters; billing records stay [S30].

## What the client is told

Nothing about attempts. The client is told only the outcome and, if
a piece changes route, the plain words in fallbacks.md.

## Failure modes

- Treating "two attempts" as "two per prompt": the limit is per
  component, whatever the wording.
- Spending the second attempt on a hunch: the sheet must name the
  failure cause from second-attempt.md first.
- Generating "a few extras to choose from": that is the loss the
  rule exists to prevent.
