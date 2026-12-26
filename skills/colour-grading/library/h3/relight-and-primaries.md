# Primaries, contrast shaping, saturation and relight in the grade

Verified: 2026-12-14

When you need X, read from the line of Y:
- What lift, gamma, gain, offset and the ASC CDL do to numbers:
  "Primary operators".
- How to shape contrast with a pivot and an S-curve: "Contrast".
- Saturation, vibrance and hue-against-hue: "Saturation and hue".
- Vignette, dodge and burn, relight: "Relight".
- Which tool for which job: "Choosing".

## When to use

Use when the grade is done by operator (in Resolve, Lumetri, CapCut,
Blender or FFmpeg) and the result must be predicted before it is
applied. The CDL and LUT file discipline is `../../frameworks/cdl-
and-lut-discipline.md`; node structure is `../../playbooks/resolve-
node-finishing.md`.

## Primary operators

All run here in Python with numpy on values 0 to 1, in linear light for
gain and offset and in display light for lift and gamma; formulas from
the common forms [judgment on naming, tools differ slightly].

- Lift (raises the blacks, fades out by white): out = x * gain + lift *
  (1 - x). Lift 0.02: 0.02 becomes 0.0396; 0.18 becomes 0.1964; 0.5 becomes
  0.51; 0.9 becomes 0.902.
- Gamma (bends the middle, fixes both ends): out = x^(1/gamma). Gamma
  1.2: 0.02 becomes 0.0384; 0.18, 0.2395; 0.5, 0.5612; 0.9, 0.9159.
- Gain (scales everything, fixes black): out = x * gain. Gain 1.2:
  0.02 becomes 0.024; 0.18, 0.216; 0.5, 0.6; 0.9, 1.08, which clips.
- Offset (adds to everything): in a log encoding an offset is an
  exposure shift, the way printer lights are; in linear it lifts
  black. One printer light is commonly quoted as about a twelfth of a
  stop [unverified]; confirm in the tool before quoting it.
- ASC CDL: out = (in * slope + offset) ^ power, then saturation about
  luma; the CDL is the interchange form for these four
  operators (ACEScct defines how its values apply there [S7003]; see
  `../../frameworks/cdl-and-lut-discipline.md`). Run here:
  slope (1.1, 1.0, 0.9) on a linear grey of 0.18 gives (0.198, 0.18,
  0.162), a warm cast of 0.14 stop each way, equal to a 10% split.

Rule: use gain for the highlights, lift for the shadows, gamma for the
middle, and offset only for a global colour or exposure move in log.
Start: no operator beyond 10% (a gain of 1.1, a lift of 0.02) before
looking at the scope [judgment]. Depart when: a look needs a push (a
night scene), and then the move is made in a scene-referred space
(`aces-transforms.md`).

Trap: lift in a display-referred tool on log footage: lift 0.02 on a
log picture lifts the blacks by many stops; transform first.

## Contrast

- Pivot: contrast scales values around a pivot, typically mid grey; a
  pivot at the wrong level moves the shadows and highlights both.
  For a scene-referred space the pivot is mid grey (0.18 linear, or
  the log code of 18% in `camera-curves.md`).
- S-curve: a toe and a shoulder. Start with a toe lift of 3 to 5% at
  the 10% input and a shoulder pull of 3 to 5% at the 90% input
  [judgment]. A curve with a steep middle clips detail in both
  directions.
- Check: the waveform should keep separation between two dark tones
  and two light tones after the move (`phone-screens-and-peaks.md`).

Trap: contrast pushed to look good on the grading monitor; phones and
outdoors read it as crushed. Check with the three conditions.

## Saturation and hue

- Saturation scales colour distance from luma; vibrance protects the
  already saturated colours and lifts the dull ones. Prefer vibrance
  for skin and brand colour, saturation for an overall look; FFmpeg
  has both (`vibrance`, `huesaturation`) [S7013].
- Hue-against-hue and hue-against-saturation curves move one family at
  a time; keep skin's curve flat (`memory-colours.md` shows how little
  a "+0.25 blue" selective move changes: sky +3 points).
- Luma-against-saturation: pull saturation in the top 10% and bottom
  10% of the scale; saturated shadows and highlights read as noise and
  fault [judgment].
- Sector start: retail, health and e-commerce keep saturation within
  +5 to -5 percent of neutral; hospitality and tourism may go +10;
  night and bleach looks go -10 to -30 [judgment].

## Relight

Run here: FFmpeg `vignette` on a flat grey of 128 (0.216 in linear
light) read at the centre, the quarter point, the middle of the left
edge and the top-left corner:
- angle PI/6: 128, 120, 97, 73 (the corner is 1.7 stops down).
- angle PI/4: 128, 110, 68, 33 (the corner is 3.8 stops down).
- angle PI/3: 128, 97, 39, 9.

Starting values [judgment]: the corner down 0.5 to 1 stop for a quiet
vignette; PI/6 is about the limit before it is visible as an effect.
Rule: a vignette is a power window with a very soft edge (feather 60%
or more); an oval mask on a face, lifted by 0.2 to 0.4 stop, is a
relight; the mask must follow the face (tracking, `../../playbooks/
secondary-grading.md`).

Dodge and burn in the grade: add 0.1 to 0.3 stop with masks in the
direction of the key light, and take the same away on the far side;
the aim is to guide the eye to the face and the product, not to add
a new light. A relight that changes the light's direction is a
retake, not a grade.

Trap: relighting a face with a flat mask: the edge shows as a halo;
add 5 to 10% of the original back, and feather.

## Choosing

- A face that is too flat in a clean ad: gentle oval relight and a
  vignette of 0.5 stop; fits.
- A product hero shot (a perfume bottle): keep the product's edges and
  colour accurate; relight the background only.
- A generated clip with odd lighting: grade at the clip level, then
  decide whether to regenerate (`../../playbooks/grade-generated-
  footage.md`); do not try to fix a wrong light direction in the grade.
- A stylised music or fashion piece: allow stronger curves and
  vignette; record the extremes in the pass.
- Not suited: relight of dark skin with a mask lift of more than 0.4
  stop (noise, grey cast); a contrast curve built on one monitor only.
