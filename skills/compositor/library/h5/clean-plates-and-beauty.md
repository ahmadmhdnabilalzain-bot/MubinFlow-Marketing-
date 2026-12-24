# Clean plates, temporal fill, inpainting, beauty work

Verified: 2026-12-14

When you need X, read from the line of Y:
- Take something out of a moving shot: "Clean plate", "Temporal fill".
- A patch of a still or one frame: "Inpainting".
- Skin, shine, a stray hair, a tired face on film: "Beauty work".
- Which route for which brief: "Choosing".

## When to use

Use when `playbooks/clean-up-and-remove.md` finds that the thing to
remove moves, is large, or sits on a texture. What may be removed is
bounded by `frameworks/product-truth-and-honest-edits.md`: no
truthful mark, no defect of the product, no safety item.

## Clean plate (a plate of the set with nothing in it)

- Rule: ask the shoot for one. A clean plate is 3 to 5 seconds of the
  same frame, same lens, same light, with the object or person out,
  shot before the light moves. Brief it in the shoot notes
  (`playbooks/open-the-job.md`).
- Start: lock it to the shot with a plane or 2D track; match
  grain, exposure and colour; blend with a soft mask; check at the
  edges of the patch for a step in grain.
- Depart when: the light changes between plate and clean plate
  (a cloud, a lamp). Use temporal fill or a repaint.
- Trap: a clean plate with the camera on a different height by 2 cm.
  A wall with a pattern shows the mismatch.

## Temporal fill

- Rule: if the thing moves, the background it hides is visible in
  other frames. Take the per-pixel median over the frames where
  the object is elsewhere, after stabilising the camera.
- Ran here (15 frames, a block crossing a gradient, noise 0.03): the
  median of the frames matched the true background to 0.0085 mean
  error, the mean to 0.0323. The mean keeps a ghost of the block; the
  median does not. A median needs the object to cover a given pixel in
  under half the frames.
- Start: stabilise to the object's background, take the median over
  15 to 40 frames, warp it back with the inverse of the stabilise.
- Depart when: the object is still for more than half the shot. Use a
  clean plate or a repaint.
- Trap: the median is noise-free and sits on a noisy plate. Add the
  plate's grain (`frameworks/grain-sharpness-and-colour-match.md`).
- Video inpainting models (ProPainter) do this with learned motion;
  ProPainter is non-commercial only [S7204]. Not for a paid job without
  written permission.

## Inpainting (a patch, a still, one frame)

Our rule: a generated fill of a still comes only from Nano Banana 3,
Flux 3.1 or Muse Image 2, and no video fill model is used (4pa). The
models below are knowledge of the craft, not our tools.

- Classical: OpenCV `inpaint` with the Telea or Navier-Stokes method
  [S7217]. It fills by spreading the colours at the hole's edge.
- Ran here: on a smooth gradient, an 80 by 30 px hole gave a mean
  error of 7 of 255 for both methods. On a brick wall, a 60 by 80 px
  hole came back with 4.9 detail (Laplacian std) against 84.9 in the
  source: smooth mortar-less mush. A small 6 by 6 px spot gave 2.9.
- Rule: classical inpaint for spots under about 10 px or smooth
  surfaces; a patch from elsewhere in the same image for a texture;
  a model for a large hole.
- Models: LaMa, trained at 256 and reported to hold to about 2k
  pictures, Apache 2.0 [S7203]. Stable Diffusion inpainting is under
  the CreativeML OpenRAIL-M licence, which has use restrictions [S7207].
  A FLUX Fill model page was not readable (gated); its licence was
  not checked, so do not use it.
- Start: dilate the mask by 3 to 8 px so the model sees clean edge
  pixels; run at the plate's size or a crop around the hole.
- Depart when: the hole has text, a face, hands or a logo. Generated
  fill invents these (`playbooks/repair-generated-faults.md`).
- Trap: grain. A model result is cleaner than the plate. Re-grain.
- Label and log: a generated fill is labelled
  (`frameworks/content-credentials-handback.md`).

## Beauty work on film

- Rule: the least that passes. Keep pores, keep lines, remove a spot,
  a stray hair, shine from a hot light, one distraction. Never slim a
  body, lighten skin, or change an eye or a nose: that changes the
  person (`frameworks/product-truth-and-honest-edits.md`; no
  likeness change without the person's written say).
- Start: a face mask from landmarks (`camera-solve-and-screens.md`);
  work on a copy; separate low frequency (tone) from high frequency
  (texture). Even out tone by a soft blur of the low band; keep
  the high band intact except for spots.
- Check: play at speed, then at half speed; look for texture that
  pulses or swims. Compare to the original on a phone.
- Depart when: the plate has heavy compression. Fix upstream first.
- Trap: plastic skin, from blurring the texture band. The test: a face
  on a 100% crop must show pores.

## Choosing

- Fits a camera lock and a small object: a clean plate. Not a model.
- Fits a pan with a passing person: temporal fill. Not inpainting.
- Fits a still with a wire or a small spot: classical inpaint. Not a
  model; it would add detail.
- Fits a large patch of sky or smooth wall: a licensed model plus
  re-grain. Not a brick or text area.
- Does not fit: removal of a logo that is part of a product, or a
  marking the law needs; that is a refusal
  (`playbooks/when-not-to-composite.md`).
- These are the profession's practices, not standards.
