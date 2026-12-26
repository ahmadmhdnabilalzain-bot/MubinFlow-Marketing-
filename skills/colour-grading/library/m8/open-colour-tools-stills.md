# Open colour tools for stills and compositing: Natron, Krita, GIMP

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which free tools can do a still or a node grade: "The tools".
- How Krita's colour management works and what to set: "Krita".
- Why the same file looks different in two tools: "Views".
- Which tool for which brief: "Choosing".

## When to use

Use it when a still, a poster frame, a brand-colour swatch or a
compositing step needs a free tool and the engine at hand is not made
for it. All are open source and cost nothing; nothing here is bought.
Compositing in Natron and in Fusion is held in the `compositing` pack
(Natron: GPLv2, OpenFX host, Python API); this file adds only the
colour side. The Krita facts are from its manual [S10706]. GIMP was not
read today and no claim about it is made beyond its being a free image
editor [unverified]. Krita and Natron are not installed here; the
view test below ran with OpenImageIO and OpenColorIO.

## The tools

- Natron: a node compositor for a graded plate that needs a comp; a
  Python API for repeated jobs.
- Krita: a painting application with a full colour-management model
  (below), useful for checking and retouching a still in a known space.
- GIMP: a general image editor; check its colour settings before use.
- OpenImageIO and OpenColorIO command lines: not interactive but exact
  (`ocio-tools-and-lut-baking.md`, `measure-in-code.md`).
Rule: for a number, use the command line; for a look at a still, an
editor with a stated working space.

## Krita

Krita has two colour systems: lcms2 for ICC profiles and OpenColorIO
for LUTs [S10706]. ICC profiles keep colour consistent across devices
(screens and printers) through a reference space; OCIO handles look
and film-style transforms [S10706]. The manual sorts spaces into:
- device spaces (a monitor or printer), made with a colorimeter;
- working spaces (the space edits are done and stored in);
- look spaces (deformed to give a look; Krita ships none for ICC)
  [S10706].
Without a profiled monitor Krita assumes sRGB for the screen and the
real colours are unknown [S10706]. Matrix-shaper profiles are shipped
with Krita; cLUT profiles are rare and used mostly for CMYK printers
[S10706].
Rule: edit and save in the working space, convert once at the end to
the output space; never edit in the screen's space.
Starting point: a 16-bit float or 16-bit integer working space for
anything that will be graded again [judgment]. Trap: converting an
8-bit file between profiles twice; each pass rounds.

## Views

The same pixels show differently under different views. Ran here
(OpenImageIO `--ociodisplay`, config `ocio://default`, a SMPTE bar
frame, 8-bit sRGB PNG):
- view "Un-tone-mapped" on "sRGB - Display": a grey of 190 stayed 190
  and 102 stayed 102 (a colour path, no look);
- view "ACES 2.0 - SDR 100 nits (Rec.709)" on the same display: 190
  became 146 and 102 became 74 (a tone-mapped, darker picture);
- sRGB to a pure 2.2 gamma: 190 became 189, 102 stayed 102 (a very
  small difference at these values).
So the same file in a managed tool with a tone-mapped view is not the
same picture as in a viewer that shows the numbers. Rule: when a
client or colleague reports a different look, ask for the tool, the
display and the view before touching the grade.
Trap: grading a still by eye in a tool whose view applies a tone map,
then delivering the file with no view baked in.

## Choosing

- A brand swatch check and a product still: numbers on the file with
  `measure-in-code.md`. Not an eye check in an unprofiled editor.
- A retouch of a delivery still: Krita or GIMP in a stated working
  space with the output profile set. Not a screenshot: it bakes the
  screen's profile in.
- A comp with keyed elements: Natron or Fusion by the `compositing`
  pack. Not an image editor's layers: no node reuse, no scripting.
- A look to be applied to a series of stills: a cube from
  `ocio-tools-and-lut-baking.md` applied by command line. Not hand
  work per image.
