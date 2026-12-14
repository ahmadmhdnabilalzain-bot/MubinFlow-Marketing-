# Playbook: track and attach

Verified: 2026-12-06

## Trigger

Something must stay fixed to a moving feature of a shot: a label on a
product, a badge, a price tag, a cut-out on a table while the camera
moves, a screen replacement, a mask for a local correction.

## Inputs

The shot, the feature to follow, the element to attach, the camera
move (from the shot's description or by looking).

## Steps

1. Choose the tracker (the motion-design pack has the longer rules,
   [tracking and repair](../../motion-design/SKILL.md)):
   - one point: position only, a label following a product;
   - two points: position, scale and rotation;
   - four points or a planar track: a flat surface seen in perspective,
     a screen, a poster, a table top, a door; a planar tracker follows
     the surface as a whole, not one spot [judgment][S34];
   - a camera solve (3D, match moving) when a solid thing must sit in
     the space [S5]; a person's task here.
2. Pick the feature: strong contrast, a stable shape, in view for the
   whole span; avoid reflections, steam and soft edges. Search area at
   least 1.5 times the largest per-frame move. [judgment]
3. Track forward and, for a long shot, from the middle outward. Review
   every frame under the tool's confidence threshold. On a generated
   plate, track two separate features of the same surface: if their
   paths part by more than 2 px at a frame 1080 px wide (a 1080 x 1920
   vertical; scale for other sizes, below), the surface is not
   rigid (it morphs between frames) and a track cannot hold an insert
   on it. Do not average them; report it and use the options in
   [repair](repair-generated-faults.md) or change the shot.
4. Apply the track to the element. Add the lens: if the plate has
   distortion or a colour fringe at the edges [S23], the element near
   the edge has the same.
5. Slip check: the attached anchor against the feature at the first,
   middle, last and worst frames, within 2 px at a frame 1080 px wide
   (a 1080 x 1920 vertical). [judgment]
6. Jitter check: a locked-on element is never smoothed; a camera
   stabilise path is.
7. Rolling shutter: on a fast pan the picture leans; an insert on a
   flat track will not lean with it [S24]. Give the insert the same
   skew, or correct the plate first.
8. Motion blur: the element needs the plate's blur: a shutter angle of
   180 degrees is the normal starting point [S29], so the blur length
   is half the distance the thing moves in one frame; measure a moving
   plate object's own blur first, since a phone or a model may not
   use 180. [judgment][S10]
9. Check at normal speed on a phone-size view: slip shows as
   swimming.

## Choosing

- One point: a label that only follows. Two points: it must also scale
  and turn.
- Planar track (four points): a screen, poster or table top in
  perspective; the default for flat things.
- 3D solve: a solid thing in the space or a travelling camera; a
  person's task.
- On a generated plate: test two features first; if they part by more
  than 2 px the surface morphs and no track holds an insert; change the
  shot.
Near alternative: stabilise the plate and attach with no track; fits a
locked shot only.

## Tolerances at other sizes

A tolerance names a frame, never a bare "1080 width". The base here is
a frame 1080 px wide (a 1080 x 1920 vertical). Slip is a fraction of
the picture, so it grows with the frame WIDTH of the delivered file.

factor = delivered width / 1080 (always from the pixel size of the
file: a "p" label such as 1080p names the height, not the width).

| Delivered file | Width | Factor | Slip 2 px | Blur 0.5 px |
|---|---|---|---|---|
| 1080 x 1920 vertical | 1080 | 1.00 | 2.00 | 0.50 |
| 1920 x 1080 landscape | 1920 | 1.78 | 3.56 | 0.89 |
| 3840 x 2160 landscape | 3840 | 3.56 | 7.11 | 1.78 |

Width ratios only; never a height ratio. A 2160 x 3840 vertical is
2160 wide: factor 2.

- A brief that gives a tolerance with no frame size: write the frame
  size you assume and show the factor. A bare "1080 width" has two
  readings (1080 px wide, or 1080p, which is 1920 wide): name both,
  take the one the placement's spec gives
  ([platform specs](../../platform-specs/SKILL.md)) and say so.
- The same rule holds for per-frame statistics (RMS, peak): a number
  measured at one size is multiplied by delivered width / measured
  width before it is reported at another. Worked case (invented): a
  0.8 px RMS on a 960-wide proxy is 0.8 x 1920 / 960 = 1.6 px on a
  1920-wide master. Against the limit that is 2 x 1.78 = 3.56 px: inside.

## Reporting a track

Write one report per track, for the shot's row.

(a) **Error per frame**, in delivery pixels (factor above), against
    the attached anchor or a reference path.
(b) **Dropout rule.** A frame whose position repeats the previous
    frame, or whose error is a single-frame spike with normal frames
    either side, is a dropout. List it in `excluded_frames`, report
    the statistics with and without it, and never drop it quietly.
(c) **Segments.** Split at any change in behaviour. An error that
    rises after some frame is drift. Report RMS and peak per segment.
(d) **No ground truth** (no reference path): overlay the attached
    element on a loop of the shot and look for slide; compare two
    independent trackers on the same feature (their disagreement is
    the error bar); hold out one point and predict it from the
    others; track forward and backward and compare the two paths.
    [judgment]
(e) **Decision.** Accept the segments inside tolerance. Hand-key the
    dropout frames and any segment past tolerance when it is short
    (about 12 frames or fewer). Re-track only when a long segment
    fails for a stated reason (the feature left the frame, it was
    occluded). Record the call and the frames. [judgment]

Worked case (invented): a 120-frame lock-on of a lid mark, delivered
1920 x 1080: factor 1.78, limit 3.56 px. Frame 31 repeats frame 30
(error 9.4 px) and the error climbs over frames 113 to 120 (peak 6.0
px). Frames 1 to 112 without frame 31: 111 frames, RMS 1.1 px. Frames
113 to 120: 8 frames, RMS 4.6 px, drift. Whole track RMS 1.81 px with
frame 31 and 1.60 without; peak 9.4 and 6.0. The whole-track number
passes and hides the drift: report by segment. `excluded_frames`: 31.
Call: accept frames 1 to 112, hand-key frame 31 and frames 113 to
120 (short); no re-track.

## Decision points

- Feature lost at occlusion or blur: split the shot, track each half,
  bridge by hand keys; the bridge is a person's task.
- Handheld shake of the plate: steady it first, and only then attach;
  steady-then-attach, never the reverse. Crop cost of steadying grows
  with the shake; over 12 per cent of scale, the picture softens.
  [judgment]
- No stable surface (a hand moving a pack): do not track a label on;
  ask for a shot where the pack already carries its label.

## Quality gate

Slip within 2 px (at 1080 x 1920) at all four sampled frames; no
jitter; blur and skew match the plate; the graphic or insert does not
slide on a pan.

## Output

Track data reference and measures, for the shot's row.

## Failure modes

- Smoothing a lock-on track so the label trails.
- A flat track on a surface in perspective: scale errors.
- Stabilising after the element was placed.
- A track that works at 100 per cent and swims at phone size.

## Effort

A planar track on a clear surface: 20 to 30 minutes. A hard track
with occlusion: 2 hours or more by a person. [judgment]

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nuke 17.1: SplatRender can relight Gaussian Splats with Direct, Point and
  Spot lights, with shadow Strength, Softness, Resolution, Bias, Depth
  Quality, Depth Range and Cutoff; the release index runs 14.0 to 17.1
  [S16450].
- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
