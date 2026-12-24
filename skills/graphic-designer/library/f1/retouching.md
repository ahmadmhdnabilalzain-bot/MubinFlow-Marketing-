# Retouching, compositing and grading

Verified: 2026-12-13

When you need X, read from the line of Y:
- Order of work and file set-up: "Order of work".
- Skin, product or composite: "Methods".
- Which method for which brief: "Choosing".
- Free tools and what was run: "Running it here".

## When to use

Use when a photograph, render or generated picture must be cleaned,
corrected, combined or graded before layout. Cut-outs, alpha and masters
are in `cutouts-and-masters.md`; what may be changed honestly is in
`photo.md` and `photo-release.md`; AI pictures are in `playbooks/ai-images.md`.

## Order of work

1. Keep the original untouched; work on a copy at 16 bit per channel
   (Krita lists 8, 16 and 32 bit depths [S5103]). Done when the
   original is read-only and the working file says its bit depth.
2. Correct before you retouch: crop, straighten, white balance, then
   exposure. Retouching on a wrong base is redone.
3. Retouch on separate layers (spot repair, frequency separation,
   dodge and burn, grade). Done when each can be switched off alone.
4. Grade last, on adjustment layers, so one grade can be copied to
   the whole set.
5. Sharpen once, for the output size (`cutouts-and-masters.md`).

## Methods

### Spot repair (heal, clone, patch)
- Rule: heal for texture next to texture, clone for hard edges,
  patch for areas over about 5% of the frame [judgment]. Heal samples
  a source and blends it into the surroundings [S5107].
- Start: a soft brush 10% larger than the blemish, sample from the
  same light and same direction of texture, on an empty layer set to
  sample "current and below".
- Depart when: the repair crosses an edge or a pattern (a tile line,
  an Arabic letter, a stitch); redraw that edge by hand.
- Trap: repeated stamps. Zoom out to 25%; a visible repeat is wrong.

### Frequency separation
- Rule: split the picture into a blurred layer (colour and tone) and a
  detail layer (texture). Fix blotchy colour on the first, blemishes
  on the second, so each is fixed without damaging the other.
- Start: blur radius where the colour patches vanish from the detail
  layer but pores or weave stay: about 4 px at 2,000 px on the long
  edge, scaled with the picture [judgment]. Detail = original minus
  blur plus mid-grey; blur plus detail minus mid-grey returns the
  original.
- Depart when: the subject is not textured (a glossy bottle, a flat
  wall). Use curves and heal instead.
- Trap: a radius too large pushes halos into the detail layer; one
  too small leaves the blotches. Check at 100% and 25%.

### Dodge and burn
- Rule: shape light with two curves layers (one lifts, one darkens),
  painted through masks at 2% to 5% flow [judgment], not with the
  dodge tool on pixels.
- Start: check by hiding colour (a black-and-white view layer on
  top); the tones must be smooth, with no patches.
- Trap: over-contrast reads as plastic. Stop when you notice it.

### Compositing
- Rule: match five things before the edge: black and white point,
  colour temperature, light direction, grain or noise, perspective.
- Start: set levels so shadows and highlights of both pictures sit at
  the same values, add the shared noise last over the whole.
- Depart when: the pieces were shot apart under different lights; re-
  shoot a plate (`video-production`) or choose another picture.
- Trap: a clean cut on a mismatched edge colour. Remove the old
  background's colour spill from edges (`cutouts-and-masters.md`).

### Grade and match a set
- Rule: one grade, applied by one layer group, to every picture in
  a set; check on three pictures side by side before the rest.
- Start: curves for contrast, hue and saturation by range for colour,
  a mild split tone only if the brand look needs it.
- Trap: grading to a dark phone screen. Check on a calibrated or at
  least a mid-brightness screen and a phone at half brightness.

### Product retouching
- Rule: the product must look like the product. Match the colour to a
  physical swatch or the maker's value; remove dust, not wear that
  the buyer will see.
- Start: clean the ground, then the product, then reflections; keep
  reflections that show shape, remove those that show the studio.
- Trap: a changed product claim. A retouch that alters size, colour or
  finish is a claim (`../compliance/SKILL.md`).

## Choosing

- Portrait for a clinic or salon page: heal and dodge-and-burn light;
  frequency separation only on blotchy skin. Not a heavy smooth: it
  breaks the trust the page is selling.
- Jar, bottle or tin on a shelf: product retouch plus a physical
  swatch. Not frequency separation, there is no texture to keep.
- Several pictures in one hero: compositing; only if a shared plate
  cannot be shot. Ask the client for their own photograph first.
- A set of 20 pictures for one grid: grade as a set. Not 20 separate
  corrections.

## Running it here

ImageMagick 6.9.12 [S5126]: split a 600 px test picture with a blur of
sigma 4, built detail as original minus blur plus 0.5, recombined. The
difference from the original was under 0.02% RMSE in both 8 bit and
floating point. GIMP 2.10.36 ran a Gaussian blur from script-fu
in batch mode. GIMP's high pass keeps sudden changes and removes large
gradients [S5106]. Photoshop is paid: needs the owner.
