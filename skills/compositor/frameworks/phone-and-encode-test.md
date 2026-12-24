# Framework: the encode and phone test

Verified: 2026-12-10

## When to use

Before hand-off of any composite for Reels, TikTok, Shorts or LinkedIn.
A composite that passes on the master can fail after the platform's
re-encode: grain softens, blacks crush, skies band, a thin matte edge
shimmers [S33]. This is the measured test and who does the part the
agent cannot.

## What the agent can and cannot do

Can: render a preview encode to the platform's published settings
(`encoding-settings` and the delivery files in [platform specs](
../../platform-specs/SKILL.md) hold the numbers; none are repeated
here), and measure the file in code before and after it. Cannot: watch on
a phone or judge feel. The phone test is automated: the encode is
played in Chromium on the throttled phone profile (390 by 844, touch),
the output is measured in code, and the watching note answers the fixed
questions. Sun and full brightness are not tested; say so.

## The test, per platform (one preview encode each)

1. Encode the composite once to the platform's settings; keep the
   master. Never encode an encode (generation loss [S33]).
2. In code, at the first, middle, last and hardest points, compare
   master and encode in the composited area, as a difference:
   - Halo band mean: still within 6 levels of the plate.
   - Edge band width: changes by under 1 px.
   - Blacks: patch mean within 3 per cent of the master's.
   - Banding strip at four times contrast: no new steps; if steps
     appear, add dither 0.5 to 1 per cent and re-test.
   - Grain: noise of a flat patch within 20 per cent of the master.
   - Brand colour: delta E 2000 of 3 after the encode.
   - Shimmer: edge-toggling count on a series does not rise by over 10
     per cent. [judgment for the last two figures]
3. Overlay bands: composited detail and graphics sit outside the
   platform's top and bottom bands ([platform specs](
   ../../platform-specs/SKILL.md) for each); measure the distance in
   pixels from the band edge; record it.
4. Contrast of graphics on the busiest frame: at least 4.5 to 1.
5. Sound off: the graphic carries the meaning alone.

## The phone step (rendered, then described by the watching note)

- Take the encode, not the master. Scale it to a mid-range phone
  screen and make a second copy with the blacks lifted and contrast
  cut, which stands for noon sun on glass.
- The watching note reads both copies of a video (the blind viewers,
  `viewer-frames`, both copies of a still) for: a cut-out
  that floats, an edge that crawls, milky blacks, a graphic lost in a
  band, a label that does not read.
- Report as a table: frame or time, what, kind (look or fault).
- Each fault becomes a change-list row.

## UAE notes

Noon sun on phones washes contrast: the 4.5 to 1 test is the minimum, not
the target, for outdoor viewing [judgment]. Arabic text in a band loses
its right edge first; test both languages.

## Worked example (Daleel Home Care)

S3 badge over a van: after the preview encode the halo is 5 levels
(limit 6), blacks within 2.1 per cent, banding strip clean, badge 82 px
above the lower band. Pass on numbers; the phone step goes to the
watching note on the phone and sun copies. Status in the pass until it
reports: "numbers measured, phone view not done".

## Failure modes

- Testing the master only.
- Saying "tested on a phone" when it was code measures only.
- Encoding the master twice for one platform.
