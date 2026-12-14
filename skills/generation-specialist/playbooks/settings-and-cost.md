# Playbook: settings and what each costs

Verified: 2026-12-06

## Trigger

Filling `settings` and `estimate` for an asset; checking `total` against the
money reserved for the piece.

## Inputs

The host's parameter list for the chosen model and its estimate for the
exact request; the destination's ceiling (`platform-specs`, delivery
ceilings); `production-plan` destinations. Dated field facts:
[model families](../frameworks/model-families.md). The attempt rules:
[media-generation](../../media-generation/SKILL.md).

## Steps

0. Print sizes: pixels over inches give ppi. A3 is 11.7 x 16.5 in, so
   900 px across is about 55 ppi, 5.5 times short of 300 ppi; work it
   out per job (`skills/higgsfield/print-size.md`).
1. Take the shape from the destination: the aspect ratio, the smallest
   resolution that reaches the master, the length the edit needs plus a
   half second of margin each end. Never generate large to scale down.
   Ask whether 4K serves the piece at all; it does only where the
   client's brief asks in writing (`LEDGER.md` 4dc). Pick the lowest
   tier that reaches the delivery size. Done when each is written
   with the ceiling it comes from.
2. Set every field that costs money, even where the default would do. A
   default left unset is a decision made by someone else and billed to the
   piece [judgment]. The fields:
   - Seedance 2.5: `duration` (4 to 30, default 5), `resolution` (720p
     default, 1080p; the API lists no 4K), `bitrate_mode` (standard or high,
     default high), `generate_audio` (default true) [S10][S11][S12].
     `aspect_ratio` is a field of text to video and reference to video
     only (default 16:9; 4:3, 1:1, 3:4, 9:16, 21:9) [S10][S12]; image to
     video, edit and extend take the ratio of their image or source and
     cannot set it, so the still is made at the right ratio [S11][S13][S7].
     `output_format` (mp4 or mov) is on text to video [S10]. 4K: the pages
     disagree and it is never set unless the client asks in writing
     (`LEDGER.md` 4dc; [model facts](../frameworks/model-facts.md)).
   - GPT Image 2.6: variant (Sunburst; Flare is never offered),
     `quality`, `complexity`,
     size or ratio, `background`, `output_format` [S1][S24].
   - Nano Banana 2.1 (cartoon characters only): resolution (1K default,
     2K, 4K), ratio, thinking level, references [S5][S24][S42].
   Done when no costly field is blank.
3. Get the estimate for the exact request from the host (Higgsfield offers
   an estimate call with the same parameters; the number for your account
   is the authoritative one) [S19]. Before it answers, size the reserve
   from [unit prices](../frameworks/unit-prices.md), marked as a table
   figure. Done when each asset's `estimate`
   comes from the host, not from memory, and carries its date (an
   undated figure is a placeholder, not an estimate).
4. Count attempts. `attempts` is 1 or 2. The estimate of an asset is its
   worst case: the single-attempt estimate times its attempts [judgment].
   This is the reserve, not the price: the quote is the line in "Price
   from the plan" below.
   A failed or moderated request is not charged and a queued one cancelled
   before it starts is refunded [S16][S19]; do not count those as spent,
   but do not plan on them either.
5. No cheap tests inside the estimate: no 480p draft, no Flash, no small-size
   trial on client work (`LEDGER.md` 4db). Each attempt is
   the chosen model at the delivery size [judgment].
6. Sum the assets into `total` and compare with the money reserved for the
   piece. Done when total is at or under it; if over, remove an asset, cut
   a setting to the delivery size or ask the Creative Director for the
   difference. The model never steps down. Never under-estimate to fit.
   The reserve stays the worst case; the quote is not the total.
   Accept rows of an edit or a reframe name frame 0 and the last frame
   of the master as unchanged, and the check is made on both.
7. Note the outputs' retention: files are kept seven days after the
   request, then deleted; the host stores the accepted assets [S19].

## Price from the plan

Use when asked to price, quote, give a cost per shot or judge an
observed rate. The reserve and the price are two numbers.

1. Write the reserve: the worst case the plan may spend, two attempts
   per asset. It is the agency's exposure, never the client's figure.
   Done when it is a number with its date.
2. Write the price as one line per kept shot: the cost sheet's unit
   cost / 0.9, then x 5, in AED (`LEDGER.md` 4de, 4ch). Spare attempts
   are not billed, and no line is written attempt by attempt. Done
   when the quote has one line per kept shot and no attempt line.
3. Read the observed accept rate to decide whether the job is ready
   and how to move by risk. It never changes the price. If the cost
   per accepted shot (unit cost / observed rate) is above unit cost /
   0.9, the gap is the agency's: one line to the managing director
   (4gi), never into the quote. Done when the gap is in that line and
   the quote is unchanged.
4. A shoot is the shooter's price lines + 20% (4gc), not x 5. A
   licence or a stock plate is a pass-through at cost (4ch). Done
   when each line carries its own rule.
5. Run `node skills/generation-specialist/scripts/price-line.mjs
   <unit> <shots> [observed-rate]`. It returns the line, the total and
   the gap. Done when the quote and the note use its figures.

Worked example:
[a Ras Al Khaimah resort reel](../examples/rak-reel-quote.md).

## What each setting costs, in direction [judgment unless tagged]

- Resolution: the largest lever on film; 1080p costs several times 480p
  per second. Set the delivery size and no more: 4K only when the client
  asks in writing (`LEDGER.md` 4dc); a vertical short seldom needs it.
- Duration: cost is linear in seconds, so cut the clip to the beats.
- Bitrate: high costs more; raise only when compression artefacts are the
  visible problem [S23][S24].
- Audio: on by default; switch off when a bed or a voice will be laid, so
  no stray sound is paid for or has to be removed [S23].
- Quality and variant on pictures: Sunburst and `high` to `max` cost more
  and run longer; the chosen variant is the one used, with no medium
  trial on client work (`LEDGER.md` 4db) [S1][S24].
- References: more references do not cost more per se but lower
  stability above the stable range [S7].
- Failed and moderated requests: not charged [S16].

## Choosing

Set the lever by what the brief fixes, largest saving first:
- Resolution: the biggest lever on film; use the smallest tier that
  serves the destination (a phone vertical needs no more than
  1080 x 1920).
- Duration: cut the clip to the beats; cost is linear in seconds.
- Audio: off when a bed or voice will be laid on top.
- Quality and variant on pictures: `high` to `max` only for dense
  lettering or a large print; raise one step at a time.
- Attempts: 1 for a safe route, 2 where the plan names a risk.
Near alternative: a cheap draft tier to test; not inside the estimate,
since a Flash, Lite or Draft test is not the delivery model.

## Decision points

- No proof clip is costed: the first paid call is the delivery clip. A
  second attempt is its own line, with a named cause and fix (4eb).
- The estimate exceeds the reserve by under 10 per cent: trim a duration
  before asking for money [judgment].
- Over by more, with every film at the needed tier, the levers in order of
  least harm [judgment]:
  1. a film from words replaced by a film from a still;
  2. duration cut to the beats;
  3. attempts 2 to 1 on assets whose risk score is 0 (a refusal then
     versions the plan);
  4. resolution lowered, but only to the destination's ceiling;
  5. an asset dropped.
  Never cut the stills that gate the films, and never lower an estimate
  to fit. List each lever's saving and its effect for the Creative
  Director to choose.

## Quality gate

No blank costly field; every estimate from the host with a date; total at
or under the reserve; no 4K or Sunburst without a stated need.

## Output

`settings` (as pairs), `estimate`, `attempts` per asset; `total`.

## Failure modes

- The ratio left at 16:9 for a vertical piece (text to video and reference
  to video), or a still made at the wrong ratio (image to video).
- Audio left on under a voice: two voices in the file.
- Estimating from a price list instead of the host's call.
- A re-generation at higher resolution after acceptance: a new attempt, not
  an upscale; use the host's upscale step if one is in the plan.

## Effort

Ten minutes a plan once the host answers.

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
