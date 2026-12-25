# CDL and LUT discipline

Read when you write a correction for a shot, hand a look to another
engine, or receive someone else's numbers. A correction that cannot be
reproduced in the other engine is not a hand-off.

## The two carriers

- **ASC CDL**: slope, offset and power for each of red, green and
  blue, and one saturation: ten numbers. The maths is
  out = (in x slope + offset) to the power p, then saturation across
  the three channels [S9]. Slope is 0 or more (neutral 1), offset any
  number (neutral 0), power above 0 (neutral 1) [S9].
- **A 3D LUT** (`.cube`): a table that maps any colour to another.
  Carries hue and saturation moves a CDL cannot. FFmpeg reads it with
  `lut3d` and a chosen interpolation [S8]; tetrahedral is the safer
  choice for smooth skin [judgment].

## When to use which

- Per-shot correction (exposure, balance, saturation): CDL. It is
  small, readable and survives an edit list as `ASC_SOP` and
  `ASC_SAT` lines.
- The film's look (a split tone, a palette push, a gentle fade): a
  LUT, plus a CDL per shot to match into it.
- Both: the order is fixed: shot CDL first, look LUT second, so the
  look is the same on every shot whatever each shot needed.

## What a CDL does not carry

Contrast about a pivot, curves, hue rotation, hue-against-hue moves,
masks, noise reduction, grain. The edit suite writes contrast beside
the CDL as its own field and says it is not carried. Rule: if a shot
needs more than the ten numbers, say which extra move it needs and
where it lives (the project file), in the `perShot` row.

## The same numbers in another space

Slope, offset and power act on whatever values they are fed. If the
encoding were a pure power of 1/g, a slope s on encoded values equals
s to the power g in linear light, a power p stays p, and an offset has
no clean equivalent [judgment]. BT.709 is not a pure power [S10], so
this is a guide only. A grade made on display-referred values and
applied in a scene-linear node compositor will not match. Blender's Color
Balance node has an Offset/Power/Slope (ASC-CDL) type that takes the
same ten numbers [S19]; whether it sees linear or encoded values
depends on the node tree [unverified]. Ask for the space. Prefer converting the
image into that space and back to converting the numbers. Prove it by
the round trip below. The
saturation step uses fixed luma weights [unverified]; read them from
the spec before reproducing it by hand.

## Name the space, every time

A CDL means nothing without the space it was graded in: the same
numbers behave differently on a log image and a display-referred one
[judgment]. OpenColorIO gives a role for this, the colour-timing
space, where corrections are applied [S6]. In the pass write
`CDL in <space>` for each row. Done when no row lacks a space.

## LUT hygiene

1. Name: `<client>_<look>_<in>_to_<out>_v<n>.cube`, for example
   `rimal_warm-roast_rec709_to_rec709_v2.cube` [judgment].
2. Size: 17 points is enough for a gentle look; use 33 for anything
   that bends colour hard or must match across engines [judgment].
3. One LUT per look; the strength is a setting beside it, never a
   second file. A mix below 100 per cent is written as a number.
4. Never stack a LUT on a clip that already carries a conversion for
   the same step.
5. Check the table at the ends: no value outside 0 to 1, no clipped
   blues or reds at the corners. Done when a ramp and a colour chart
   pass through without a hard edge.
6. Skin protection is not available on the default engine: the host
   refuses it by name (blender/engine-support.md). Protect skin by
   measure instead: keep the look's strength low enough that skin
   stays in its band, or use a skin window where Resolve is passed
   (secondary-grading). Record which you used.
7. The LUT is data you made: keep it in the project folder, reference
   it by path and version, and never paste its values into a note.

## Round trip proof

Write the CDL, read it back, apply it to a test frame in both engines
and compare the pixel values of a grey ramp and a skin patch. Done when
the difference is under 1 per cent of range on the ramp [judgment].

## Failure modes

- Numbers handed over without a space.
- A look built twice: once in a LUT and once in per-shot curves.
- A LUT with a clipped corner that turns a blue shirt into a flat
  blob.
- A contrast change forgotten because the CDL could not hold it.

## Choosing

- A correction per shot to hand to another engine: ASC CDL, with the
  space named. Not a LUT: it cannot be edited per shot.
- A look the CDL cannot carry (hue rotation, a print curve, a gamut
  map): one LUT, space named, with its strength. Not a stack of LUTs.
- Receiving someone else's numbers: ask which space they are in before
  you apply them. Not an assumption of display-referred.
- A round trip to another tool: prove it with a frame and a number
  (round trip proof). Not a trust in the preset name.

Traps: a CDL applied in the wrong space; a LUT with an input range
assumption that clips; no name on the space.

Reopen if: the tool or its version changes.
