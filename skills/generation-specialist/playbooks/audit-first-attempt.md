# Playbook: audit the first-attempt rate

Verified: 2026-12-06

## Trigger

Every month; and at once when the quality reviewer's count of the share
accepted at the first attempt falls below the target.

## The numbers

- Target: about nine in ten accepted at the first attempt (the owner's
  measure, `LEDGER.md` 4bd). In bulk, 10 to 20 per cent redone is accepted:
  so the alarm line is 80 per cent over a month, never below [judgment].
- The unit: an asset of a signed plan. First-attempt pass = the reviewer
  accepted attempt 1. There are no planned drafts on client work (`LEDGER.md`
  4db); the plan states which attempt is the one counted.
- Read it by kind (picture, film from still, film from words, voice,
  effects, music), by model, by subject (food, interior, car, fashion,
  property, person) and by risk score.

## Inputs

The reviewer's counts and refusal rows for the period, the plans, the
host's routing data.

## Choosing

- Fewer than 20 assets of a kind: report the count and do not conclude.
- A cluster on one model: change the routing row, with date and
  evidence.
- A cluster across models: change the shot design or the references.
- Near alternative: judge by the ranking board; it only says whether a
  model was updated, the project's own record decides.

## Steps

1. Pull the period's assets and their first-attempt result. Done when there
   are at least 20 assets per kind; with fewer, report the count and do not
   conclude [judgment].
2. Split the failures by refused row and fault name (catalogue words). Done
   when the top three faults hold at least half the failures, or the
   spread is named.
3. Classify each cluster by cause class (prompt, reference, settings, shot,
   model). A cluster of one fault on one model points to the model; one fault
   across models points to the shot design or the reference.
4. Act on the cause:
   - Shot design: raise the bar of the risk screen (a score of 2 now
     redesigns) and add the shot type to the examples.
   - Reference: add the missing views to the anchor set rule.
   - Settings: add the field to the pre-submit check.
   - Model: change the routing row, and write the date and evidence.
   - Accept rows too strict or too loose: agree wording with the reviewer
     (a row that fails everything or nothing is wrong).
5. Compare with the board of rankings only to read whether a model got
   an update; the project's own record decides [judgment].
6. Write the finding in four lines (what fell, how far, the cause, the
   change) to the Creative Director. Done when the next month's number will
   show whether it worked.
7. Re-read the dated [model facts](../frameworks/model-facts.md) against
   the host's catalogue and update its date and change log. Done when
   every model used this month has a re-read date and a changed field has
   triggered a one-asset prompt re-test [S31].

## Before there is a record (the first three months)

No first-attempt rate exists yet: none has been measured, and the pack's
"nine in ten" is a target, not a result [judgment]. Until 20 assets of a
kind are judged, state "no rate yet" in the audit note, not a figure. Log
each asset in a sheet with these columns: date, job kind, model and mode,
asset id, attempt number, accepted at attempt 1 (yes or no), refused row,
fault name, cause class. Done when the
sheet exists before the first paid request.

## Decision points

- Rate under 80 per cent on one model for one kind: switch the routing row
  and re-test with 10 assets before trusting it [judgment].
- Rate high but the reviewer's refusals at second attempt are many: the
  first attempts are being accepted too easily, or the second attempts are
  the real failure; read the accepted ones against the bar (the five
  leaders' standard: `quality-reviewer`).
- A model update lands (a new version): re-test the prompts of the top five
  job kinds; guides change with versions [S23].

## Quality gate

At least 20 assets per kind before a conclusion; every cluster has a cause
class; every action has an owner and a date.

## Output

A short audit note; changes to routing, the risk screen or the templates.

## Failure modes

- Concluding from 6 assets.
- Blaming the model for a shot-design fault.
- Raising the target to ten in ten: perfection is not the measure, and a
  reviewer pushed to it refuses nothing or everything.

## Effort

Two hours a month.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
