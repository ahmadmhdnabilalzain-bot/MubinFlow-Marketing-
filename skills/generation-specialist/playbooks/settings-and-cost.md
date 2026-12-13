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
   Accept rows of an edit or a reframe name frame 0 and the last frame
   of the master as unchanged, and the check is made on both.
7. Note the outputs' retention: files are kept seven days after the
   request, then deleted; the host stores the accepted assets [S19].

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
