# Playbook: settings and the estimate

Verified: 2026-12-20

## Trigger

Filling `settings` and `estimate` for an asset; checking `total` against the
reserve held for the piece.

## Inputs

The model row ([model facts](../frameworks/model-facts.md)), the code's
estimate for the exact request, the destination's ceiling (`platform-specs`,
delivery ceilings), and the `production-plan` destinations. The attempt
rules: [media-generation](../../media-generation/SKILL.md).

## Steps

0. Print sizes: pixels over inches give ppi. A3 is 11.7 x 16.5 in, so
   900 px across is about 55 ppi, 5.5 times short of 300 ppi; work it out
   per job.
1. Take the shape from the destination: the aspect ratio, the smallest
   resolution that reaches the master, the length the edit needs plus a
   half second of margin each end. Never generate large to scale down.
   Films are 1080p or 720p only; 4K serves only a still that print or a
   crop needs (`LEDGER.md` 5ay). Done when each is written with
   the ceiling it comes from.
2. Set every field that costs money, even where the default would do. A
   default left unset is a decision made by someone else and billed to the
   piece [judgment]. The fields:
   - Nano Banana 3: size (1K to 8K), ratio, background, thinking level,
     references and mask [S3][S31].
   - Muse Video 2.0: mode, duration (4 to 30 s), ratio, references by role;
     sound is native and has no field [S31].
   - Happy Wan: mode, duration (2 to 45 s), resolution (720p or 1080p),
     ratio, first and last frame, references [S31].
   Done when no costly field is blank.
3. Take the estimate for the exact request from the code. It is the
   authoritative figure and carries its date (an undated figure is a
   placeholder, not an estimate). No price is written in the plan from
   memory. Done when each asset's `estimate` comes from the code.
4. Count attempts. `attempts` is 1 or 2, never more: at most twice the
   estimate (`LEDGER.md` 4k). The estimate of an asset is its worst case:
   the single-attempt estimate times its attempts [judgment]. A failed or
   moderated request is not charged; do not plan on that either.
5. A film's one short test of a hard movement, in the same model at its
   smallest size, is counted in the estimate and never delivered (5ax);
   no cheaper model, draft or Flash tier (`LEDGER.md` 4db). Each attempt
   is the chosen model at the delivery size [judgment].
6. Sum the assets into `total` and compare with the reserve. Done when
   total is at or under it; if over, remove an asset, cut a setting to the
   delivery size or ask the Creative Director. The model never steps down.
   Never under-estimate to fit. Accept rows of an edit or a reframe name
   frame 0 and the last frame of the master as unchanged, and the check
   is made on both.
7. Note the outputs' retention: the host stores the accepted assets.

## What each setting changes, in direction [judgment unless tagged]

- Resolution: the largest lever on film. Set the delivery size and no
  more; films 1080p or 720p only, never 4K (`LEDGER.md` 5ay).
- Duration: cost is linear in seconds, so cut the clip to the beats.
- Audio: native sound is on; switch it off when a bed or a voice will be
  laid, so no stray sound has to be removed [S31].
- Size on pictures: take the smallest tier that reaches the delivery size.
- References: more references do not cost more per se but lower stability
  above the stable range.

## Choosing

Set the lever by what the brief fixes, largest saving first:
- Resolution: the smallest tier that serves the destination (a phone
  vertical needs no more than 1080 x 1920).
- Duration: cut the clip to the beats.
- Audio: off when a bed or voice will be laid on top.
- Attempts: 1 for a safe route, 2 where the plan names a risk.
Near alternative: a cheap draft tier or another model to test; never,
since neither is the delivery model (the movement test uses it).

## Decision points

- Only the movement test is costed as a proof (5ax); the next paid call
  is the delivery clip. A second attempt is its own line, with a named
  cause and fix (4eb).
- The estimate exceeds the reserve by under 10 per cent: trim a duration
  before asking for more [judgment].
- Over by more, with every film at the needed tier, the levers in order of
  least harm [judgment]:
  1. a film from words replaced by a film from a still;
  2. duration cut to the beats;
  3. attempts 2 to 1 on assets whose risk score is 0;
  4. resolution lowered, but only to the destination's ceiling;
  5. an asset dropped.
  Never cut the stills that gate the films, and never lower an estimate to
  fit. List each lever's effect for the Creative Director to choose.

## Quality gate

No blank costly field; every estimate from the code with a date; total at
or under the reserve; no 4K without a stated need.

## Output

`settings` (as pairs), `estimate`, `attempts` per asset; `total`.

## Failure modes

- The ratio left at 16:9 for a vertical piece, or a still made at the
  wrong ratio for an image to video.
- Audio left on under a voice: two voices in the file.
- Estimating from a remembered figure instead of the code's estimate.
- A re-generation at higher resolution after acceptance: a new attempt,
  not an upscale.

## Effort

Ten minutes a plan once the code answers.
