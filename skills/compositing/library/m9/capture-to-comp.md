# Photogrammetry and splats: from a capture to a plate element

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- Can this capture method be used on a client job: "Licences".
- How many photos, what they must show: "Rule".
- Which route for which brief: "## Choosing".

## What it is

Photogrammetry solves camera positions and a 3D surface from many
overlapping photographs. Gaussian splatting fits millions of soft 3D
blobs to the same photographs and renders them fast from new angles; it
gives a view, not a clean mesh. Both give a compositor a way to turn a
real product, shop or room into something that can be re-lit, re-framed
or placed, with the truth rules of
`frameworks/product-truth-and-honest-edits.md`.
Nothing here was run: no capture, no GPU, no photographs were available
(the pack has no client files). Everything below is read from licences
and documentation [S10808 to S10811].

## Licences first

- COLMAP (structure from motion, multi-view stereo): the new BSD licence
  for COLMAP itself; its third-party dependencies are licensed apart and
  may change the licence of a build [S10811]. Use: allowed; keep the
  notice; check the build you take.
- gsplat (a splat renderer and trainer library) and nerfstudio: Apache
  2.0 for the code [S10809] [S10810]. Use: allowed; keep notices.
- The original Gaussian-Splatting code from Inria and MPII: licence
  grants use "for research purposes ... non-commercially", for research
  and evaluation only [S10808]. Use: not on a client job; use the Apache
  libraries or ask the owner.
- Weights and trained splats: a trained splat of a client's product
  belongs to the client's material; log it as an element in
  `frameworks/licensed-element-log.md` and keep it off any shared host.
- Reading a licence file is not a legal opinion and not a claim of
  compliance; the owner decides when one is unclear.

## Rule

Rule: capture to be solved, not to look nice. Overlap of 60 to 80 per
cent between neighbouring photographs; a ring at three heights; fixed
focus and exposure; no moving objects in frame; mark the scale with a
ruler in shot.
Start (a product on a turntable or a table): 60 to 120 photographs,
matte or sprayed-matte surface where allowed; gloss and glass fail
(the solver cannot match a moving reflection).
Depart when: the object is glass, chrome or liquid (model it:
`playbooks/glass-caustics-and-hero-finish.md`,
`playbooks/turntable-and-3d-jobs.md`);
the place is large and needs a lens-true plate (shoot the plate).
[judgment: the overlap and count figures are practice, not a standard;
test on the first set and keep the count that solves.]
Trap: delivering a splat view as if it were a surface; a splat is
a rendering of the photographs, and from an unshot angle it shows fog
and floaters. Do not show an angle the capture did not see.
Trap: a mesh from photogrammetry on a reflective product; the shape is
wrong and looks right in a still.

## Checks before the element goes in a shot

- Scale against the ruler; a false scale breaks the lens match.
- Reproject: the solve's camera positions against the photographs; a
  large error means the set is not solved.
- Colour: shoot a grey card and a colour chart in the set; match them as
  `frameworks/grain-sharpness-and-colour-match.md`.

## Choosing

- Fits: a matte, opaque product (a bag, a box, a shoe) for turntable
  re-framing or a placed shot; a small interior corner for a dolly move.
- Fits: a place the client owns and can photograph for ten minutes, for a
  background the shot can lean on.
- Does not fit: glass, chrome, liquid, hair, a face; people (consent and
  likeness: see the compliance pack on people in media).
- Does not fit: a job where the product's printed detail must be exact at
  close range; use the client's own macro stills and cut
  it out.
- Near alternative: a generated product view (`media-generation`):
  quick, not true to the product; only with the check of `product-and-place`
  fidelity rules. Near alternative: a 3D model from the client's CAD, when
  they have one: exact, better than capture.
- Splats against a mesh: splat for a fly-through view; mesh for relight,
  shadows and a placed product (a splat does not take light).
