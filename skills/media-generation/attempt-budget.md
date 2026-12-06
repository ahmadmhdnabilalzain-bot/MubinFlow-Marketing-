# The attempt budget

Read first. Every other file assumes this rule. Two words are used
strictly in this pack:

- A **piece** is one deliverable slot of the plan: one picture, one
  clip, one voice track, one music track, one reference set.
- A **step** is one kind of paid call inside a piece: a still that
  will be animated; the animation; a line of a voice track.

## The rule

Each step may be attempted twice at most, and a piece's total actual
cost may not pass twice its estimate, whichever bites first. The
reason: the client's payment covers the provider's actual cost plus
a margin, and the margin is the only cushion for a bad first result.
A third attempt, or spending past twice the estimate, turns the job
into a loss. The engine refuses it. Only the operator may allow it,
with the reason written down. The agent never asks a provider for a
third, never splits a piece to reset a count, and never uses another
tool to hide a retry.

## What counts

Every paid call that produces or changes a piece's media counts as
an attempt of its step:

- generate, edit, extend, restyle, upscale, inpaint, or repair a
  section of a track (including regenerating one section);
- a test line for a voice;
- training a character or a reference set (a Soul ID style
  character, a finetune);
- a call that completes and is poor: it is charged [S11][S12], so it
  is a spent attempt even if the file is thrown away;
- a call that completes and is never opened: still spent. Judge it
  before anything else is submitted.

What does not count:

- A call the provider ends as `failed` or `nsfw` is not charged and
  any reserved amount is refunded [S11][S12]. Record it on the sheet.
  A second `nsfw` on the same step means the request or its input
  touches something the provider refuses: stop and take the fallback.
  Never reword to slip past moderation; circumventing filters breaks
  the provider's terms [S29].
- A request cancelled while queued is refunded [S11]. Cancel only
  while queued; a request that has started cannot be cancelled. The
  statuses are queued, in_progress, completed, failed, nsfw and
  canceled [S10].
- A `429` from a full queue creates and charges nothing [S31]: wait
  and submit once.
- Choosing a voice from the free library previews. A paid test line
  counts.
- Transcribing or measuring a result. The product's analysis does
  that, not the agent, and it is not an attempt.

Counting rules that close the usual loopholes:

- A multi-shot call (several shots in one request) is one step and
  one attempt, whatever the number of shots. It is an allowed route
  for a sequence (video-from-image.md).
- A batch is always 1. Never ask for four outputs.
- A fallback shot, a simpler version or another route for the same
  piece draws on the same piece's ceiling. It gets no fresh budget.
  Steps already spent stay spent.
- Splitting one piece into two pieces to get two more attempts is
  not allowed; the plan decides the pieces, not the agent.

## Before the first call

The request sheet (request-sheet.md) states, before any money moves:
the piece, its steps, the worst-case number of paid calls (two per
step), and the plan's estimate for the piece. Example: a clip made
from a plate still has two steps, so the worst case is four paid
calls. If the worst case cannot be priced inside twice the estimate
(for example a long clip at the highest tier twice), say so and
change the plan's route before the first call, not after.

Higgsfield can estimate a call before it runs: the same body posted
under `/estimate` on the same model path [S11]. Read it to compare
two models that serve a shot equally; take the cheaper. Prices and
the cost rule live in the product, not here. For speech the cost
arrives with the response, not before [judgment]: keep the text
short and settle the script before the first call.

## Idempotency: a repeated call is not a new attempt

Send an `Idempotency-Key` on every Higgsfield generation call
[S37]. The rules from the provider's own page [S36]:

- One unique key per intended generation; keep it until the first
  response arrives. UUIDs are recommended.
- If the response is lost, repeat the same request with the same
  key: the provider returns the original request and does not
  start or charge another generation.
- Reuse a key only when endpoint, body, webhook and
  `Hf-Expires-After` are unchanged. The same key with a changed
  body is refused with `422`; do not answer that by minting a new
  key automatically: work out whether it was a bug or a deliberate
  new attempt.
- Attempt 2 always takes a new key, even if the body were the same.
- A completed, failed, `nsfw` or cancelled request keeps its
  identity; a replay does not restart it.

Read the first request's status before any resubmission.

## Retention: save at once

Seven days is the default retention of a finished request's files,
not a minimum. An account can be set from one hour to seven days, a
call can shorten it with `Hf-Expires-After` (3,600 seconds or more),
and the file URL stops working at `expires_at` [S11][S30][S37].
Read `expires_at` from the status response and save the accepted
file to the product's store at once. A request can be deleted
early with its files, prompt and parameters; billing records stay
[S30].

## The record

One sheet per piece, kept even when attempt 1 is accepted. It holds
each step's attempt number, the exact body sent, key, request id,
status, analysis inputs, verdict and single change. Without the sheet
attempt 2 may not be made: the one change cannot be named.

## What the client is told

Nothing about attempts. Only the outcome, and if a piece changes
route the plain words in fallbacks.md.

## Failure modes

- Treating "two attempts" as "two per prompt" or "two per file".
- Spending the second attempt on a hunch: name the cause first.
- "A few extras to choose from": that is the loss the rule prevents.
- Retrying an ambiguous network failure with a new key.
