# Playbook: write the generation plan

Verified: 2026-12-06

## Trigger

A `production-plan` is signed and holds at least one generated part. No
asset is made, and no paid request is submitted, until the
`generation-plan` is signed.

## Inputs

Signed `production-plan` (and the reviews it gained: yours, and the film
editor's for a film), `creative-brief`, `brand-guidelines`,
`arabic-brand-sheet`, the money reserved for the piece. Template and field
meanings: [generation-plan](../templates/generation-plan.md).

## Steps

1. Review the production plan first. Answer one question for each shot:
   can it be made right the first time? Run [design a
   shot](design-a-shot.md). If a shot scores 3 or more, return it to the
   Graphic Designer with the points and a change that fixes it. Done when
   every shot is made-able or returned, and your review (agree, change or
   object) is on the plan.
2. List the assets. One row for every picture, film, voice, effect and music
   the plan needs: stills before the films that start from them, anchor
   assets before the shots that use them. Done when every shot of the
   production plan is served by at least one asset and no asset serves no
   shot (`purpose` names the shot or picture).
3. For each asset, fill: `kind`, `model` and `why` ([choose the
   model](choose-the-model.md)), `promptData` (the data of the prompt per
   its anatomy file, not a free essay), `references` with roles,
   `settings` as pairs ([settings and cost](settings-and-cost.md)).
4. Set `after`: the assets that must be accepted first. A `film-from-still`
   names its still. An asset that uses a reference made in this plan names
   the reference's asset. Voice before the film that takes it as
   reference. Draw the order as a list; no loop. Done when the order is
   acyclic and the first assets have an empty `after`.
5. Write `accept`: at least three checks per asset that the reviewer can
   pass or fail by looking and listening, from the asset's own faults
   ([accept rows](../frameworks/accept-rows.md)). Done when each row names
   what is looked at and what passes.
6. Set `attempts` to 1 or 2: 2 for the assets whose risk score is 1 or 2,
   or that depend on a new reference; 1 where the shot is safe or an
   anchor already carries it [judgment]. A third attempt is never planned:
   none exists (`LEDGER.md` 4k); the engine refuses it and no person
   decides it. Actual cost may not pass twice the estimate. The
   reserve covers both attempts; the quote does not (step 8).
7. Write `risks`: for each asset with `attempts` 2, or a risk point, what
   may fail the first time and the fall-back (another
   model, a composite, a changed shot), with the fall-back's own
   estimate: the signed risk is what lets you use it without a new plan
   version. Done when each fall-back is a concrete action with the asset
   it affects and its cost.
8. Write "Alternatives rejected" for each asset: the model or route
   chosen with its fact, two nearest routes not taken each with a
   checkable fact and whether tested, and what would reopen the choice
   ([alternatives in the plan](../library/m9/alternatives-in-the-plan.md));
   "Not applicable:" for a client-fixed model.
9. Compute `estimate` per asset and `total`. Done when total is at or
   under the money reserved. Never ask a model for words on screen: no
   `promptData` carries lettering, a logo or Arabic text; where words
   appear in the piece the renderer lays them on and the plan says where.
   The quote is one line per kept shot ([settings and cost](
   settings-and-cost.md), "Price from the plan"), not the estimate.
   Write each asset's `confirmed` setting and its `size` or `seconds`
   ([confirm before paid](confirm-before-paid.md)); the host refuses a
   paid call without them. Done when every asset has both.
9. Run the [plan review check](../checklists/plan-review.md). Done when it
   passes on evidence.
10. Send to the `quality-reviewer` and then the `creative-director`. Answer
    a refusal row by row; do not argue a taste.

## Expected attempts

The cap stays: two attempts at most per component (`LEDGER.md` 4k, 4de);
the aim is a first-time pass in about nine cases in ten [judgment].
Use the acceptance rate to judge whether a job is ready to plan.

1. Per asset, p = the share accepted first time x the share of
   accepted shots that survive the later steps (composite, check,
   client). Take the later failure share from the audit
   ([audit](audit-first-attempt.md)); none recorded: write "not
   measured" and use the stricter reading. Done when p shows both
   shares.
1a. A rate measured on a shot that was then redesigned is untested:
   re-pilot the new shot before using it. A rate from fewer than ten
   tries is written with its exact bound, not as a point figure.
2. Expected attempts = 1 / p.
3. If 1 / p is above 2 (p below 0.5), the job is not ready: the plan says
   so, and the prompt, the model or the reference is fixed first. Do not
   plan more attempts, a third attempt or a larger reserve to cover it.
4. If 1 / p is 2 or less, plan `attempts` 1 or 2 by the rule above; the
   estimate is the worst case of two attempts.
5. Write the stop per shot, before the first attempt, from the full
   p ([after a refusal](after-a-refusal.md), "Stop numbers").
6. Pick the upload tool per shot: only a shot that uploads a
   reference needs the file tool; the rest need no upload.
7. Every row that shows a person carries its consent or clearance id
   (see [people and consent](people-and-consent.md) and
   [before submit](../checklists/before-submit.md)).

Worked case (fictional): a hotel lobby still where a doorman's hands show,
measured p = 0.4 per attempt. 1 / 0.4 = 2.5, above 2: not ready. Verdict:
"not ready; reframe so hands are out of shot, then re-measure". A framing
with p = 0.8 gives 1 / 0.8 = 1.25: ready, `attempts` 2 at most, consent id
of the invented doorman in the row. Chance of passing within two attempts
at p = 0.4 is 1 - 0.6 x 0.6 = 64 per cent, short of the aim of 90.

Worked case (fictional):
[a sweets film of three shots](../examples/sweets-attempts.md).

## Choosing

- One attempt: a shot that is safe or already carried by an anchor.
- Two attempts: a risk score of 1 or 2, or a new reference; the reserve
  covers both, the quote does not.
- Not ready: measured p under 0.5 per attempt (1 over p above 2); change
  the shot first, then re-measure.
- Near alternative: plan the whole film as one asset; never, since the
  host allows a paid request only for a named asset inside its estimate.

## Decision points

- The reserve is too small: say which assets to drop or which tier to lower;
  list the cost of each; the Creative Director decides.
- The reviewer asks for 5 accept rows on a simple asset: add them if each
  catches a real fault; a row that cannot fail is noise [judgment].
- After sign-off an asset must change (a new shot, another model): a new
  version of the plan, signed again; the host allows paid requests only for
  an asset of a signed plan and within its estimate.
- A piece with film and stills: stills come first in `after` so a still
  refused does not waste a film.

## Quality gate

Every shot served; `after` acyclic; no asset without `model`, `why`,
settings, estimate, 3 or more accept rows, attempts 1 or 2; risks named;
total within reserve; no asset asks for words.

## Output

A `generation-plan`, signed off by the Creative Director agent after the Quality
Reviewer's review.

## Failure modes

- Accept rows that restate the prompt ("a nice picture").
- A film listed without its still in `after`.
- `attempts: 2` on everything: the first attempt is then not planned to be
  right.
- A total that omits a planned second attempt.
- Promise-language in `why`: "will look perfect"; state the evidence and the
  risk.

## Effort

Two hours for a piece of three films and two stills; half a day for a set.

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
