# Playbook: the stills pass (Photoshop-class work)

Verified: 2026-12-10

## Trigger

A still needs compositing or retouch in step with a film: a pack shot
placed in a generated scene for a poster or a cover frame, a supplied
cut-out laid on a plate, a packaging mock-up, a thumbnail that matches
the film's look. Brand design and layouts are the Graphic Designer's;
you own the believable placement, the matte and the record.

## What Photoshop does here, and how this agent gets the same

Photoshop is the desk tool for layered, colour-managed stills: layer
masks and non-destructive adjustment layers, smart objects that keep the
original and can be replaced, and Content Credentials that record edits
[S40]. This agent cannot open it. It gets the same result by: placing a
supplied cut-out on a plate with the bench (still render), measuring the
result, and writing the layered spec below for the Graphic Designer
(`graphic-designer`) to build. State plainly in the pass which of
the two happened. A smart-object page of Adobe's help could not be read
for this pack [unverified]; the behaviour below is general practice.

## Steps

1. Source of truth: the supplied photographs by id; shoot angle, lens,
   light noted. A dented box or old label: ask for a new photograph;
   never retouch to a state the product is not in.
2. Colour: working space named (sRGB for web and social unless the
   client's sheet says otherwise; a wider space only if the whole chain
   is managed); bit depth 16 for editing, 8 for delivery; embed the
   profile. Convert once, on purpose ([alpha and colour](
   ../frameworks/alpha-colour-and-bit-depth.md)).
3. Layer spec, bottom to top: plate (locked, smart object); contact
   shadow; cast shadow; reflection (faded); product (smart object of the
   supplied photograph, masked, never redrawn); edge treatment (defringe
   1 px, edge blur to the plate's softness); colour and light matching
   as adjustment layers clipped to the product; grain layer (monochrome
   noise at the plate's measured level); graphic layers last.
4. Masks: non-destructive, a vector or raster mask, never an erase. Hair
   and fabric edges refine softly; a complex one that fails is re-cut or
   the shot changed.
5. Match the film: same grade look, same grain, same light direction as
   the shot it belongs to; the cover frame and the first frame are the
   same picture.
6. Naming and delivery: `<client>_<asset>_<ver>_<space>.psd` for the
   layered master, flattened export in the platform size ([platform specs](
   ../../platform-specs/SKILL.md)); keep the layered file.
7. Measures: the same as film (halo under 6 levels, brand colour delta E
   2000 of 3, grain within 20 per cent); check at 100 per cent.
8. Label and provenance: a still altered or generated is listed for the
   platform label; Content Credentials kept ([provenance framework](
   ../frameworks/content-credentials-handback.md)).

## Choosing

- Layered file with smart objects: fits a still that will be revised or
  resized for several placements.
- Flattened export only: fits a final the client signs; keep the layered
  master beside it.
- Profile choice: sRGB for web and social unless the brief names print.
Near alternative: a frame pulled from the film; fits a social still
that must match the grade exactly, not a still that needs its own light.

## Worked example (Rimal Roastery)

The poster cut of the 250 g bag on the generated counter: of five
photographs, the one taken 8 degrees above the plate's angle passes the
10 degree view-angle test but is the second choice; the nearest-angle
photograph is the smart object, with a 1 px defringe, a contact shadow at
6 per cent blur and 45 per cent opacity, a window-left cast shadow, and
grain matched to the film's frame. The layered file and a flat PNG are
listed; fibres at the fold are held for machine check.

## Failure modes

- Flattening early: no later fix.
- A colour profile dropped on export (a washed look on a phone).
- Retouching the product to a better state than it is.
