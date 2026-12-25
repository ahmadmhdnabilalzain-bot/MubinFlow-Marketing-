# Chroma subsampling and illuminants: the maths a grade leans on

Verified: 2026-12-14

When you need X, read from the line of Y:
- What 4:2:0 and 4:2:2 do to keys, text edges and saturated edges:
  "Chroma subsampling".
- How to turn a chromaticity into a colour temperature, and a gap into
  a correction: "Colour temperature".
- Why CRI is not the number to trust for film light: "CRI and TLCI".
- Which route fits a brief: "Choosing".

## When to use

Use when a key looks ragged on a phone file, red text shimmers on a
dark picture, or a mixed-light shot will not balance. Mixed light on
set is `../../playbooks/brief-the-shooter.md`; the editor's pack covers
correction (`../../../video-editing/SKILL.md`).

## Chroma subsampling

Video stores brightness at full resolution and colour at lower
resolution: 4:4:4 keeps all, 4:2:2 halves colour horizontally, 4:2:0
halves it both ways. Consequences for a grade:
- A hard coloured edge (red against green, a red title on a dark
  field) is spread across the colour samples. Run here (FFmpeg 6.1.1
  and a 64-pixel strip: pure red on the left, green 0,160,0 on the
  right): in 4:4:4 no pixel moved by more than 12 levels; in 4:2:2 and
  4:2:0 the two pixels at the edge did, to (188, 22, 0) and (66, 139,
  13). A one-pixel edge line is therefore two pixels of a mixed colour.
- Keys pulled from 4:2:0 or 4:2:2 footage have soft, blocky edges; pull
  the key before heavy compression, or from the generation source
  (`../../frameworks/generated-footage-faults.md`).
- Fine coloured type under 24 px height, thin strokes or Arabic
  diacritics on a coloured ground lose their colour at the edges; keep
  the luminance contrast alone enough (`delivery-limits.md`).
- Deliver 4:2:0 where a platform insists (almost all do), but grade and
  key in the highest chroma you have: ProRes 4:4:4 or 4:2:2, EXR, PNG
  [judgment].

Rule: do the chroma-critical work (keys, text, saturated graphics) in
4:4:4 or RGB and convert to 4:2:0 once, last. Start: render titles in
RGB, grade, then one conversion. Depart when: the platform's own
re-encode will convert anyway; then protect only the luminance
contrast. Trap: converting to 4:2:0 for a "proxy" and grading the proxy.

## Colour temperature

A white point's correlated colour temperature (CCT) comes from its
chromaticity (x, y). McCamy's cubic: CCT = -449 n^3 + 3525 n^2 - 6823.3
n + 5520.33, with n = (x - 0.3320) / (y - 0.1858) [S7026] (the sign of
the denominator is checked below). Run here (Python):
- D65 (0.3127, 0.3290): 6505 K.
- D50 (0.3457, 0.3585): 5001 K.
- Illuminant A (0.4476, 0.4074): 2856 K.
- ACES white (0.32168, 0.33767): 6000 K [S7007].
- DCI white (0.314, 0.351): 6306 K.
The D65, D50 and A values equal their nominal temperatures (6504,
5003, 2856 K), which is the check that the formula is entered
correctly.

Gaps are better judged in mired (1,000,000 divided by kelvin) because
equal mired steps look equal. Window daylight (6505 K, 154 mired) next
to a tungsten bulb (2856 K, 350 mired) is a gap of 196 mired; 5600 K
against 3200 K is 134 mired. A rule of thumb [judgment]: under about
20 mired the eye accepts a mix; over 60, balance on the face and let
the rest go warm or cool (`../../frameworks/skin-tone-range.md`
allows 1,000 to 1,500 K of drift on the room).

## CRI and TLCI

The colour rendering index Ra is criticised, with the gamut area index
and the colour quality scale offered as alternatives; one test found a
memory-colour based metric tracked viewers' preference best [S7027].
For cameras the European Broadcasting Union notes that CRI was not
meant for television; its TLCI scores a light as a camera and display
would see it [S39]. Rule: judge a light for film by TLCI or by
shooting a chart under it, not by CRI alone. Start: ask the shooter or
venue for the TLCI or a test chart frame of the lamp
(`../../playbooks/brief-the-shooter.md`). Trap: accepting "CRI 95"
on a sheet without a chart frame.

## Choosing

- Green or blue screen work for a UAE ad (a product on a generated set,
  a presenter on a virtual studio): 4:4:4 or RGB masters, key early,
  4:2:0 last. Fits any key.
- A talking head with Arabic subtitles: grade at 4:2:2; make the
  subtitle luminance contrast do the work.
- Mixed window and tungsten light in an old souq or a hotel lobby:
  balance on skin, measure the gap in mired and set the room's drift.
- Not suited: CRI alone for LED panels on a shoot; a key from a
  4:2:0 phone clip without a clean plate; temperature of a coloured
  gel by McCamy (the formula is for near-white points).
