# Playbook: stall plan when no client photographs exist

Verified: 2026-12-10

## Trigger

A shot needs the client's real product, place or person and no usable
photograph has come; or queues, refusals or a blocked model have stalled a
piece with a date near. The wrong answers are to invent the product or to
wait silently. This is the plan when neither can be done.

## Inputs

The production plan, the shot list, what the client has sent (list it),
the delivery date, the reserve, the queue state ([queues and
limits](queues-and-limits.md)).

## Choosing

- Hold the blocked asset and ask once, for the smallest fix, with a
  date and what moves if it is late.
- Work that does not need the picture: voice, music, an invented setting
  with no product, the empty plate for a later composite.
- Fall-back ladder to the Creative Director if the picture never comes.
Near alternative: invent the product; never, a real product is not
invented.

## Steps

1. Name what is missing, per shot, in one line: "no side or back of the
   tin", "no photograph of the villa's front". Done when each blocked shot
   has a one-line gap.
2. Hold the blocked assets. Do not submit a generation that would invent
   the real thing: a real product is never invented (SKILL.md, principle
   3). Held assets spend nothing.
3. Ask for the smallest fix, through the Account Manager, once and in one
   message: a numbered list of the exact photographs (front, back, sides,
   top, scale shot in hand), on a plain background, at least 1,500 px on
   the long side, in daylight; a phone is enough [S23][judgment]. Give a
   date and what moves if it is late.
4. While waiting, do what does not need the missing picture: sequence
   work that is true without it, for example an invented setting with no
   product, voice, music, the empty plate for a later composite. No draft
   or cheaper-tier test renders: the chosen model only (`LEDGER.md` 4db).
5. Offer the fall-back ladder to the Creative Director, in this order,
   each cheaper and slower to approve than the last:
   1. Hold the shot and move the date.
   2. A stills-only version: the accepted stills with motion by the editor
      (a push, a cut) and no generated film of the product.
   3. A shot without the product's face: hands from behind, a cup, the
      setting, the pack in shadow, with the client's logo laid by the
      designer afterwards.
   4. Licensed stock or the client's own earlier footage in the true
      colours, cleared for the use.
   5. A text-led or graphic piece with no product picture.
   Never: an invented product that looks like the real one, a competitor's
   picture, or a face from the web.
6. Tell the Account Manager the consequence in plain words: date moved,
   scope changed, or version delivered; and what it costs (nothing spent
   while held).
7. Record the stall in the asset's note: what was missing, when asked,
   what was chosen, who agreed. Restart on the day the pictures arrive:
   run the anchor first.

## Decision points

- Client cannot supply any picture by the date: step 5.3 or 5.5; the
  Creative Director signs the change in scope.
- The stall is the host's (queue full, model blocked, balance): follow
  [queues and limits](queues-and-limits.md); do not move the request to
  another model to bypass a moderation refusal.
- A third attempt wanted to "fix" a missing picture: no; the cause is the
  input, not the prompt.

## Quality gate

No generated stand-in for a real product; one clear request sent; a dated
fall-back chosen by a named person.

## Worked example: Rimal Roastery

Only the front of the box and the capsule pack arrived (Scenario 1 input).
The film shot that opens the lid needs the inside and back. Hold that
shot. Ask for the back, sides and inside by Thursday. Meanwhile make the
two shots that do not need them (the counter at dusk, the woman at the
window, seen from behind). If nothing comes: stills-only version with the
box front, and a cup in the foreground for the lid shot's place.

## Failure modes

- Inventing the missing side and hoping the label is right.
- Asking for "more pictures" with no list.
- Waiting past the date without telling anyone.
- Spending the reserve on trial renders of the blocked shot.

## Effort

Fifteen minutes to write the ask; then the ladder is a decision.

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
