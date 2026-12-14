# Playbook: a flagship film on a small budget

Verified: 2026-12-11

## Trigger

A real film at a leading agency's standard, on a reserve a large
studio would spend in an hour (about USD 24). Cut scope, never the model.

## Inputs

The reserve and its hold, prices [provisional], the free generations on
the plan, the brief, the consent rows, what live footage the client can
supply.

## Steps

1. Spend limit: reserve divided by 1.15 (24.00 / 1.15 = 20.87). The
   hold stays untouched.
2. Count usable seconds, not made seconds. Made = usable + handles (0.5 s
   each end for a social cut). Budget the made seconds of the plan, then
   once more for a redo of every shot. Done when worst case sits under the
   spend limit.
3. Cut scope: fewer shots, shorter shots (3 to 4 s), a designed end card
   from the designer, the bed from the sound designer. One idea carried
   by a few shots made well beats many made badly. Do not drop to cheaper
   or draft models; they redo more and cost more usable seconds.
4. A real person in the idea (a baker, a founder): the client's consent
   form first. The best answer is a short real phone clip of that
   person, with consent, matched in the edit
   ([match to live](match-generated-to-live.md)); the generated shots are
   the product, steam, the oven glow.
5. Order: the free generations on the riskiest shot, then one proof
   shot, written stop rule: two failed attempts on a shot means re-plan,
   never a third. Money after each step is written in the plan.
6. Stills at the smallest size that serves; the ratio set in the field.
7. Each shot has three accept rows (the one fault it is likely to show,
   the product true to the reference, the safe areas for the end card).

## Choosing

- Fewer, shorter shots (3 to 4 s) and a designed end card: the first
  lever when the reserve is tight.
- Free generations on the riskiest shot, then one proof: the order of
  spend.
- Smallest still size that serves, ratio set in the field.
Near alternative: a slideshow of stills with motion from the edit;
right when the reserve cannot cover usable seconds at the delivery tier.

## Decision points

- One long pass: refused. 45 s at 0.20 = 9.00 a throw; one fault means
  43 per cent of the reserve spent on a trim.
- "Use the cheap models": refused with the number: scope is the lever.
- The client's own photograph of a real person: consent or none.

## Output

The shot list, the money table with the hold, the order of work, the
proof shot and the stop rule.

## Failure modes

- Counting made seconds and finding the redo unaffordable.
- Choosing the cheaper model and calling it the same film.
- Spending the hold.

## Effort

An hour to plan, one proof shot before any other.
Example: [bakery film](../examples/dar-al-hilwa-sweets-film.md).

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
