# Memory colours: skin, sky, sand, sea, foliage

Verified: 2026-12-14

When you need X, read from the line of Y:
- What a memory colour is and why it limits a grade: "Principle".
- Starting bands for sand, sky, foliage, sea and dunes: "Starting
  bands".
- How to hold or move one colour without moving others: "Method".
- Sky and sand recipes for a UAE outdoor shot: "Sky and sand".
- Which approach fits which brief: "Choosing".

## When to use

Use when a look is being built or a place graded and a familiar thing
(a face, the sky, the dunes, the Gulf water, a palm) must still look
like itself. Skin is a full file of its own: `../../frameworks/skin-
tone-range.md`. The real-place method is `../../playbooks/grade-to-
the-real-place.md`.

## Principle

A memory colour is the hue a viewer expects of a familiar object; it
shifts how the actual colour is seen, so a grey banana looks yellowish
and a viewer corrects the other way to cancel it [S7022]. For a
colourist the consequence is practical: a look may move an object
away from its expected colour only as far as the story pays for.
Viewers forgive a teal shadow but not teal skin, and a violet sand or
a green sky reads as a fault.

## Starting bands

No standard gives hard bands, so these are working bands [judgment],
set in HSV hue (degrees), saturation and value of a mid-lit sample of
the object, from patches built and measured here:

| Object | Hue | Saturation | Note |
|---|---|---|---|
| Skin | 15 to 28 | 30 to 55% | on the scope near the skin line |
| Dry sand | 30 to 42 | 25 to 45% | pale dune; test patch 37, 41% |
| Red dune | 15 to 28 | 55 to 75% | evening or iron-rich sand |
| Clear sky | 205 to 225 | 35 to 60% | paler at horizon; haze lowers it |
| Gulf water | 170 to 195 | 55 to 90% | turquoise; murky water goes green |
| Foliage | 85 to 120 | 40 to 65% | palms and ghaf trees lean grey-green |

The check: a sample whose hue sits outside its band moves back toward
it, unless a lit or reflected reason is visible in the frame. Skin
bands defer to the skin file; the scope band there is in scope
degrees, a different scale from the HSV hues here.

Method for any other object (a brand's uniform, a fruit, a car):
sample the real object under neutral light, record hue, saturation and
value, and hold that as its band; never use the generated picture's
colour as the reference (`../../playbooks/keep-the-product-true.md`).

## Method

Rule: change a memory colour only after neutral balance and skin are
settled, with a qualifier that excludes skin, and in steps of at most
10 hue degrees or 10 saturation points per node [judgment].

Run here (FFmpeg 6.1.1, `huesaturation`, six patches, readings in
HSV hue/sat/value after each move):
- Original: sand 36/41/76, sky 216/59/85, foliage 108/63/40, skin
  23/45/72, sea 183/85/68, dune 20/69/70.
- `huesaturation=colors=b+c:saturation=0.25`: sky 216/62/87 and sea
  183/93/71; sand, foliage, skin and dune unchanged. A slider of
  0.25 gave only +3 points on the sky: the selective range is a
  weighting, not a full move; the `strength` option raises it.
- `colors=y:saturation=-0.2`: sand 37/39/75; skin 23/44/72 moved by
  one point; the dune by two. So a yellow selection nearly protects
  skin but not entirely.
- `colors=g:hue=10:saturation=-0.15`: foliage 110/60/40.
- Everything at -0.2: all patches lose 2 to 7 points; sea 85 to 78.

Reading: selective moves are gentle and safe; a visible change needs a
mask or a stronger setting, and then skin must be excluded.

Trap: pulling the sky bluer with a global blue push also tints
shadows and skin in shade; use the sky's own mask or a gradient
window, and check skin afterwards.

## Sky and sand

Sky:
- Start from a gradient window (top to horizon) rather than a hue
  qualifier; keep the horizon paler by 15 to 25 saturation points than
  the zenith [judgment].
- UAE dust and humidity lift and whiten the sky near the horizon
  (`../../playbooks/grade-to-the-real-place.md`): preserve that haze
  as a cue of place; do not grade a Gulf summer into an alpine blue.
- Avoid cyan skies: hue under 195 reads as water or fault.

Sand:
- Sand takes the colour of the light: low sun goes orange-red, midday
  sun goes pale cream. Match to the frame's light, not to a postcard.
- Hold the sand's hue within its band and let its value carry the
  light; if sand turns neutral grey in a night or desaturated look the
  scene loses place (see the day-for-night run in `day-for-night.md`:
  sand reached 61/60/60 when desaturated by half and tinted blue).
- Reflected warm sand light on skin is real: allow skin a hue shift of
  up to 5 degrees toward orange in dune scenes; more is a fault
  [judgment].

## Choosing

- A tourism or hospitality film in the desert: bands for sand, sky and
  skin set first; look comes through contrast, grade of shadows and
  light, not a hue shift of the land. Fits.
- A product on a styled set where the sky is a CG or generated plate:
  match the plate to the product's real colour and the sky to its
  band; check both (`../../playbooks/grade-generated-footage.md`).
- A stylised look with a deliberate colour shift (a teal-sand
  surreal ad): allowed if the brief names it and the client approves;
  record the bands left and why.
- Not suited: bands as targets for artistic or night looks; one band
  for every skin; a sky graded without reference to its horizon.
