# Camera log curves: the table, the decode, the exposure check

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which curve and gamut a clip carries: "The table".
- Whether a clip is exposed right from the scope: "Exposure from codes".
- How to decode a code value to scene light: "Decode".
- Which curve to ask a shooter for: "Choosing".

## When to use

Use when a clip arrives in a camera log curve (a phone, a cinema
camera, a hired shooter's file) and the grade must start from known
numbers. Management in a tool is `resolve-colour-management.md` and
`aces-transforms.md`; tags on the file are `container-tags.md`.

## What a log curve is

A log curve spends equal code steps on each stop of exposure over most
of its range, with a toe near black where the sensor cannot hold the
same step [S7000]. It is a storage shape for scene light, not a look.
A curve is half the story: the gamut (primaries) travels with it, so
the pair is named together (S-Log3 with S-Gamut3.Cine, V-Log with
V-Gamut, Log C with ALEXA Wide Gamut) [S7000][S7001].

## The table

Codes are 10-bit, full-range scale 0 to 1023, for scene reflection of
0%, 18% (mid grey) and 90% (white card). The last column is how many
stops above mid grey the curve itself reaches at code 1023; a camera
clips earlier, so it is the curve's ceiling, not the camera's range.

| Curve | Black | 18% | 90% | Ceiling | Source of numbers |
|---|---|---|---|---|---|
| V-Log | 128 | 433 | 602 | 8.0 | vendor [S7001] |
| Log C3, EI 800 | 95 | 400 | 572 | 8.3 | 18% vendor [S7000] |
| Canon Log 2 | 95 | 407 | 575 | 8.4 | black vendor [S7002] |
| Canon Log 3 | 128 | 351 | 577 | 6.3 | black vendor [S7002] |
| S-Log3 | 95 | 420 | 598 | 7.7 | computed, [unverified] |
| Log C4 | 95 | 285 | 428 | 11.3 | computed, [unverified] |
| Apple Log | 154 | 500 | 697 | 6.1 | computed, [unverified] |
| ACEScct | 75 | 423 | 559 | 10.3 | ceiling vendor [S7003] |

Reading the table:
- The vendor documents give black and grey for V-Log (128, 433, 602)
  and grey for Log C (0.391, which is 400/1023) and black for the
  Canon curves; the rest of each row was computed here from the
  curve formulas (see "Ran here"). The S-Log3, Log C4 and Apple Log
  rows are computed and not checked against the vendor paper, which
  could not be opened; treat them as [unverified] until read.
- Canon states the dynamic ranges as percentages: Canon Log 800%,
  Canon Log 2 6400% (three stops over Canon Log) and Canon Log 3
  1600% (one stop over Canon Log) [S7002].
- ACEScct 1.0 is ACES about 222, just over 10 stops over mid grey
  [S7003]; that is why its ceiling is high and its grey sits at 0.4136.
- Log C has one parameter set per exposure index. The EI 800 set is
  good enough for most work: against the true EI the exposure error
  stays under 10% up to scene white for EI 200 to 1600 [S7000].
  Read the EI from the file metadata when it is known [S7000].

## Exposure from codes

Rule: put a grey card or a skin or wall you know on the waveform, read
its code, compare with the table. One stop is about 70 to 76 codes
near mid grey on most of these curves (computed here: S-Log3 76 up and
73 down, V-Log 72 and 70, Log C3 73 and 71, Canon Log 2 71 and 69;
Log C4 about 59 and 54; ACEScct 58) [judgment on use].

Start: a grey card at 18% should land within 20 codes of the table
value (about a quarter stop). A card 60 codes under the table is
about a stop under; plan the noise, not the highlight.

Depart when: the camera applies exposure compensation inside the log
(some phones lift grey on purpose), or the card is not 18%. Then
use the clip's own grey as the reference and write the offset in the
grade pass.

Trap: reading the waveform of a log clip as if it were Rec. 709.
Log grey sits near 40% to 50% of the scale, not at 18% of it; a clip
that "looks flat and dark" may be exposed correctly.

## Decode

The generic Log C form: encoded = c * log10(a * x + b) + d for x above
a cut, and e * x + f below it; decode inverts it [S7000]. V-Log: out =
5.6 * in + 0.125 below 0.01, and c * log10(in + b) + d above, with
cut 0.01, b 0.00873, c 0.241514, d 0.598206 [S7001]. A decode is
exact only with the matching parameters and, for Log C, the EI.

## Ran here

Environment: Python 3.13, colour-science 0.4.7 from PyPI (it holds the
vendor formulas). Script, in full:

    from colour.models import (log_encoding_SLog3, log_encoding_VLog,
        log_encoding_ARRILogC3, log_encoding_CanonLog3)
    for n, f in (("S-Log3", log_encoding_SLog3),
                 ("V-Log", log_encoding_VLog)):
        print(n, [round(float(f(x)) * 1023) for x in (0, .18, .9)])

Result: V-Log 128, 433, 602 equals the vendor figures [S7001]; Log C3
18% gives 400, equals ARRI's 0.391 [S7000]. Because two vendor values
reproduce exactly, the other rows are trusted as arithmetic but not as
vendor statements.

## Choosing

- Colour work on a hired cinema camera, ARRI, Panasonic or Canon:
  take the vendor log with its gamut and manage it by transform
  (`resolve-colour-management.md`). Fits any HDR or wide-gamut
  deliverable.
- A phone shot for a social post: do not ask for log. A phone's HLG or
  standard clip survives the platform re-encode (`platform-re-
  encoding.md`); log on a phone needs a transform and a colourist
  and gains nothing on a small screen.
- A phone log clip for a hero film, cut with cinema clips: Apple Log
  is the one to take, with the transform, and shot in the daylight
  the table assumes. Not for fast same-day turnaround.
- ACEScct is not a camera curve: it is the grading space inside an
  ACES project, never a file you ask a shooter for [S7003].
- Not suited: any log clip graded without a transform, or graded with
  a creative look LUT stacked on top of a transform already done.

Trap: mixing curves on one timeline and matching by eye. Transform
each to one space first, then match.
