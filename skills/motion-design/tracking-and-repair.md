# Tracking, stabilising, clean plates and repair

Verified: 2026-12-14

Read when something must stay attached to a moving feature, a shaky
shot must be steadied, a thing must be removed from a shot, or a
camera artefact must be repaired. Hand work (difficult tracks,
cloning through a moving camera) is not done; the agent specifies,
checks, and cuts the shot or regenerates it where tracking fails.

Fits: something that must stay attached to a moving feature, a shaky shot to
steady, a thing to remove from a shot, or a camera artefact to repair.

Not for: hand work such as difficult tracks or cloning through a moving
camera; the agent specifies, checks, and cuts or regenerates instead.

**No shoot is sold.** Where a shot cannot be repaired, regenerate it, cut
around it, or ask the client for another file of their own.

## Choose the tracker

- **Point, one feature**: position only. A label following a product.
- **Two points**: position, scale and rotation. A badge on a
  box that turns.
- **Corner pin, four points, or planar**: a flat surface seen in
  perspective, tracked as a plane. Screens, posters, signs, doors. Most
  stable of all because it uses many features across the surface.
- **Camera solve (3D)**: when a 3D object must sit in a scene
  ([three-d-literacy.md](three-d-literacy.md)).

Tracker input: a feature with strong contrast and stable shape, a
search area wider than the largest per-frame move (1.5 times it), a
template that fits within the feature. Read the confidence per
frame in the tool's figures, and treat any frame under the tool's
threshold as a loss (below).

## What goes wrong, and the number to check

- **Slip**: the attached element drifts from the feature. Measure: the
  element's anchor against the feature's position at the first, middle
  and last frames and at the worst frame: within 2 px on a frame 1080
  pixels wide (scale by width over 1080).
  [judgment]
- **Jitter**: high-frequency noise in the track. A locked-on element
  must not be smoothed (it would lag); a camera-stabilise path is
  smoothed.
- **Loss** at occlusion, blur or leaving frame: split the shot, track
  in two halves or from the middle outward, and bridge with hand
  keys.
- **Perspective error**: a flat track on a surface in perspective gives
  scale errors; use planar.

## Stabilising

Two goals: lock-off (a still camera feel) and smooth (keep the move,
remove the shake). Smooth is the default; a locked-off result looks
unnatural where the original panned.

1. Track the camera move; low-pass the path (cut off frequencies above
   about 1 Hz for a smooth move). [judgment]
2. Apply the inverse; the frame edges show empty borders: scale up to
   hide them.
3. **The crop cost**: output scale is `1 + 2 x max offset / width`. A
   shake of 60 px on a frame 1080 pixels
   wide needs 11 per cent; over 12 per cent the
   picture softens and graphics placed afterwards may shift. [judgment]
   Reject footage that needs more; regenerate the shot, cut around it, or
   ask the client for a steadier file.
4. Stabilise before adding graphics, never after.
5. Warp-based stabilisers in desktop tools also repair parallax and
   can warp edges; such behaviour is `[unverified]` here, and a blind
   model viewer checks the corners.

## Rolling shutter

A sensor that reads its picture line by line exposes lines at slightly
different times, so moving subjects or a moving camera give skew (a
lean) and wobble (the jello effect on vibration) [S39]. Diagnose from the
Gemini watching note and code measures: a vertical edge (a door frame) that
leans while the camera pans
and straightens when it stops; edges that wave in handheld telephoto
shots. Measure the lean of a vertical edge in degrees across the pan:
more than 1 degree is visible. [judgment] Repair needs the sensor's
readout time or an estimate by the tool; set the tool's rolling-
shutter correction before stabilising, not after. A heavy repair
leaves its own wobble: say so and run the corner and wobble measures (`automated
check`). Prevention is cheaper: ask for a locked camera or a slow pan
in the generation prompt.

## Clean plates and object removal

A **clean plate** is a version of the shot without the unwanted thing.
Climb this ladder from the cheapest:

1. **Reframe or crop** it out (check the output size).
2. **Ask the client** for a clean plate they already hold (same camera,
   same light, 5 to 10 seconds).
3. **Patch from other frames** on a locked shot: take the clean
   background from a frame where the object was elsewhere and
   place it by the track.
4. **Fill by tool** from surrounding pixels, patch by patch
   (`[unverified]` for any one desktop tool).
5. **Generate** the filled region: only with a clean reason, never
   by default; see [media-generation](../media-generation/SKILL.md)
   and its attempt rule, and [code-or-generation.md](code-or-generation.md).

Checks on the patched area from the frame-difference series: on a
locked shot the patch region's frame-to-frame difference matches its
neighbour's within 1 percentage point (a boiling patch has more);
the Gemini watching note reports no repeated texture tile in the
patch. Grain on the patch matches the plate (compositing basics).

## Rules for logos and people

Never remove a mark that tells the truth about the shot (a regulator's
badge, a disclosure, a safety sign). Never alter a real person's
appearance beyond ordinary clean-up without consent on file
(video-production `permits-and-consent.md`). Removing a competitor's
logo from a scene is allowed only when the right to use the footage
is clear; the agent flags it.

## What the agent does and what it does not do

- Agent: choose tracker type, name the features, set the numeric
  targets, run the slip, crop and patch checks, write the ladder
  choice with the reason.
- Not done: difficult tracks and cloning across moving cameras by
  hand. Every repaired shot gets a blind model viewer pass.

## Failure modes

- A lock-on track smoothed, so the label trails.
- Stabilising after graphics were placed.
- A crop of 20 per cent from a stabiliser, with soft output.
- A patched area that boils against its surroundings.
- A skewed pan stabilised without fixing rolling shutter first.

## Choosing

- One-point track: fits a label on a rigid feature. Two points: fits a
  badge that must scale and turn. Planar or surface tracks fit a
  screen or a sign. Pick the cheapest that holds for the whole shot.
- Track a shot against reframe the shot: fits a short, clear track.
  When the feature leaves frame, blurs or is covered, cut the shot
  shorter or regenerate it.
- Stabilise lightly (smooth the move, keep some drift): fits a
  hand-held shot you want to feel real. Heavy stabilise crops 5 to
  10 per cent of the frame and warps the edges; allow for the crop
  in the framing.
- Clean plate against object removal by painting: a clean plate fits
  a locked camera; painting fits a short or static shot. A moving
  camera with a moving subject: say it needs hand work and decline.
- Rolling shutter repair: fits a fast pan on a phone; check the result
  with the watching note and code measures.

Traps: a track that slips in the last 10 frames; removing a logo or a
person without the right to; trusting a track judged only at quarter
size.
