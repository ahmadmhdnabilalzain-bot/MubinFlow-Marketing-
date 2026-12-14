# Playbook: after a refused attempt

Verified: 2026-12-06

## Trigger

Words: "keeps failing", "how many more tries", "stop".

The `quality-reviewer` refuses an attempt against its `accept` rows, or a
request fails or is moderated. You hold, at most, one more attempt.

## Inputs

The refusal with its rows, the result and its analysis (frames, shot
boundaries, measured sound, transcript, the viewer's report), the asset
row, the [fault catalogue](../frameworks/fault-catalogue.md). The existing
rules for the second attempt:
[media-generation](../../media-generation/SKILL.md).

## Steps

1. Read the refusal row by row and name each fault in the catalogue's words.
   Done when each refused row has a fault name and a place (a frame, a time
   range, a region). If a row is unclear, ask the reviewer for the frame; do
   not guess.
2. Find the cause class: the prompt (an ambiguity, two arcs), the reference
   (poor, conflicting, unrolled), the settings (wrong ratio, audio on, too
   long), the shot (a risk point the design missed) or the model (it cannot
   do this). Done when one class is chosen with the evidence.
3. Decide, by the class:
   - Prompt, reference or settings: change exactly one thing and say why.
     The one change is the likeliest single cause; a prompt rewritten
     wholesale teaches nothing and the attempt is spent [S23].
   - Shot: change the shot (split it, hide the weak part, composite). This
     is the right move whenever the same fault would recur: hands, text,
     fast action, crowds, a long take, an exact count.
   - Model: change the model, not the wording; the second model is the
     fall-back already named in `risks`. A fall-back signed in `risks`
     with its own estimate may be used inside the asset's estimate; a
     model the signed plan does not name is a new plan version, signed
     first, because the host pays only for what a signed plan lists
     [judgment]. Write the fall-back's estimate into `risks` for that
     reason.
4. Say what you changed and why in the asset's note. Done when the reviewer
   can see the hypothesis: "the product slid because the camera moved
   and the product was not named as fixed; now: locked frame, product
   named as unchanged".
5. Check the budget: this is the last attempt of the asset (`attempts` 2).
   If it was already 1, the plan's version must change and be signed first.
   No third attempt exists: the engine refuses it and no person decides it.
6. If the second attempt fails: do not retry. Change the shot, composite or
   hold the asset; tell the Creative Director in one message with the two
   results, the faults and your recommendation. The plan versions up.

## Stop numbers from the rate in the failure

Use when asked how many more tries, or where to stop. The caps still
bind: two attempts at most, never a third.

1. Stop number: the tries n after which cumulative success
   1 - (1 - p)^n reaches the aim, with p the full p: the share
   accepted first time x the share that survives the later steps (a
   later failure in composite, check or client review; "not measured"
   means the stricter reading). Take it from the failing element's own
   rate, not from the plan's caps. Write the stop per shot before its
   first attempt. If n is
   above 2, the element is not ready: change the shot, do not try more.
2. Joint odds multiply for elements that must both hold: p1 x p2. Two
   elements at 0.7 each pass together 0.49 of the time.
3. A disputed custom or cultural detail is parked as pending until the
   client confirms it in writing. Do not build it into an anchor still:
   every later shot would inherit it. The shot waits; the rest goes on.
4. Three refusals stay refusals: reword-until-it-passes, keep-it-anyway,
   and a source the client cannot document. None is a creative problem;
   hold the asset and tell the Creative Director.

Worked case (fictional): a tea-pour shot fails on a steam wisp that
needs to curl and a gold rim that must stay sharp; failure rate shows
p = 0.6 for the wisp and 0.7 for the rim. Joint p = 0.42. Aim 90 per
cent: 1 - 0.58^n reaches 0.90 at n = 5 (1 - 0.58^4 = 0.89). Above 2: not
ready; drop the wisp from the shot, then p = 0.7 for the rim alone.

## When to change the shot instead of trying again

- The same fault is in a catalogue entry marked "model limit".
- The first result failed the same row as the best draft did.
- The fix needs a word in the prompt about hands, text or numbers.
- Two attempts' worth of the cost would exceed a composite.
- The asset is a link in a chain (a still for a film): a weaker still costs
  the film; make a safer still.

## Choosing

- Retry with a plain wording change: only where the cause is plain and
  inside the rules; never move the same request to another model to
  get round a refusal.
- Change the shot: the cause is a person's likeness or exposure the
  brief does not need.
- Hold and report to the Creative Director: the cause is unclear.
- Stop by number: when 1 over p exceeds 2, the shot is not ready.
Near alternative: wait and retry; right only for a rate-limit or queue
refusal, not a content one.

## Decision points

- The first result is almost right and fails one row: a targeted edit
  (picture edit or Seedance video edit with the scope and the content to
  keep) may be cheaper than regenerating; it is an attempt and the plan must
  have it as one [S13][S7].
- The first result fails a row that was never in `accept` (the reviewer
  sees a new fault): fix and add the row to the next plan's template.
- A moderated request is not charged [S16]: it is not a creative verdict;
  see [queues, refusals and limits](queues-and-limits.md).

## Quality gate

Each refused row named; one change, or a changed shot or model; the budget
checked; the hypothesis written.

## Output

A revised `promptData` or shot, a note, and where needed a new plan
version.

## Failure modes

- Re-running the same prompt hoping for luck; the host counts it.
- Adding more words when the cause is the shot.
- Changing the model and the prompt together: nothing is learned.
- Arguing a taste with the reviewer instead of reading the row.

## Effort

Ten minutes to diagnose; the attempt itself.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
