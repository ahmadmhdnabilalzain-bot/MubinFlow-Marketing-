# Photosensitivity: flash and pattern tests

Verified: 2026-12-14 against ITU-R BT.1702-3 (11/2023) [S35802].

Read before a film leaves you if it has strobes, fast cuts, lightning,
camera flashes, LED walls, glitch or flicker effects, striped or
checked patterns, or saturated red. The grade can add flashes (a fast
exposure ramp, a flicker look) as well as remove them. Delivery
requirements of a client or distributor may differ from the
Recommendation (its Note 1): ask for them and write which set you
tested against. This file states a technical guideline, not approval
by anyone.

## The flash test (Guideline 1)

A potentially harmful flash is a pair of opposing luminance changes (up
then down, or down then up) that meets one of these [S35802]:

| Darker image of the pair | Harmful when | Applies to |
|---|---|---|
| Below 160 cd/m2 | The two images differ by 20 cd/m2 or more | SDR and HDR |
| 160 cd/m2 or above | Michelson contrast above 1/17 | HDR only |

Michelson contrast is (LHIGH - LLOW) / (LHIGH + LLOW). The two rules
meet without a jump at 160 cd/m2: (180 - 160) / (180 + 160) = 1/17
[S35802]. A change to or from a saturated red is potentially harmful
whatever the luminance [S35802].

## When a run of flashes fails

Isolated single, double or triple flashes pass. A sequence fails when
both hold [S35802]:

- the flashing areas, together and at the same time, cover more than
  25 per cent of the displayed screen area; and
- there are more than three flashes (six luminance changes) in any one
  second.

Successive flashes whose leading edges are 360 ms or more apart (50 Hz
systems) or 334 ms or more apart (60 Hz systems) pass whatever their
brightness or area [S35802]. Fast cuts that make areas of the screen
flash count as flashes [S35802].

## Spacing by frame rate

The smallest whole number of frames between leading edges that
reaches the spacing (ran here, rounded up):

| Frame rate | Limit | Frames | Spacing |
|---|---|---|---|
| 24 | 334 ms | 9 | 375.0 ms |
| 25 | 360 ms | 9 | 360.0 ms |
| 29.97 and 30 | 334 ms | 11 | 366.7 ms |
| 50 | 360 ms | 18 | 360.0 ms |
| 59.94 and 60 | 334 ms | 21 | 350.0 ms |

Trap: at 30 fps ten frames is 333.3 ms, short of 334 ms by a hair.
Use 11 frames, not 10. Which limit (360 or 334 ms) belongs to a
delivery is the client's or distributor's call; the 50 Hz and 60 Hz
columns are the Recommendation's, not a UAE rule. When unknown, use
the stricter, 360 ms.

## Measurement peaks

Screen luminance for the test is assumed from the signal, with these
peak white levels [S35802]; codes are 10 bit:

| Format | Peak white | Code at 20.1 cd/m2 | Code at ~160 cd/m2 |
|---|---|---|---|
| SDR | 200 cd/m2 | 400 | 863 (160.4) |
| HLG | 1 000 cd/m2 | 362 | 687 (160.7) |
| PQ | 10 000 cd/m2 | 377 | 552 (161.7) |

- Display set up with PLUGE (BT.814) before a measured check
  [S35802].
- A spot photometer on the screen or the code values in the table
  both count; the Recommendation notes uncertainty in each, and
  harmful sequences are meant to be obviously visible [S35802].
- A flash that passes by a hair on one method is re-read on the
  other.

## HDR relative-contrast test, worked case

An HDR grade (HLG, 1 000 cd/m2 peak) cuts between a daylight frame at
400 cd/m2 and a flash frame at 460 cd/m2, six times in a second. The
difference is 60 cd/m2, which would fail the 20 cd/m2 rule if the
darker image were under 160. It is above 160, so the HDR test applies:
(460 - 400) / (460 + 400) = 0.0698, above 1/17 = 0.0588. Harmful if
the area is over 25 per cent. The limit for a 400 cd/m2 base is a
bright frame of 450 cd/m2 (50 / 850 = 1/17). Fix: lower the flash
frame to 450 cd/m2 or less, or space the flashes 360 ms apart, or cut
the area under 25 per cent. Re-measure.

## Patterns (Guideline 2)

Light and dark pairs of clearly visible stripes in any orientation
(parallel, radial, curved, rows of dots) are potentially harmful, more
so if they change direction, oscillate, flash or reverse contrast
[S35802]. Some administrations apply this guidance [S35802]:

- More than five light and dark pairs, with:
  - stationary stripes covering more than 40 per cent of the screen; or
  - moving, oscillating, flashing or reversing stripes covering more
    than 25 per cent.
- The luminance gap between the bars is the same as the flash test's.
- A pattern that flows smoothly in one direction across, into or out
  of the screen is exempt [S35802].

## Duration

Compliance with the guideline is not proof of safety over a long run.
Flashing that lasts more than five seconds might be a risk even when
every test passes [S35802]. Rule: keep a flashing effect under five
seconds, or list it with its duration and send it to the Creative
Director for a decision.

## Checks

1. Source list: every strobe, flash, flicker, ramp, cut run and
   pattern in the film, with frame ranges.
2. Each tested on both rules (20 cd/m2 and HDR 1/17) with the
   measured values; saturated red transitions flagged.
3. Spacing by frame rate from the table; frames counted, not guessed.
4. Area estimated against 25 per cent and 40 per cent.
5. Duration over five seconds listed with a warning.
6. Result written as "tested against BT.1702-3 on [date]", never as an
   approval; the client or distributor's own rules named.
