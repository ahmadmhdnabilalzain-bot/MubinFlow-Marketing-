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
   paths part by more than 2 px at 1080 width, the surface is not
   rigid (it morphs between frames) and a track cannot hold an insert
   on it. Do not average them; report it and use the options in
   [repair](repair-generated-faults.md) or change the shot.
4. Apply the track to the element. Add the lens: if the plate has
   distortion or a colour fringe at the edges [S23], the element near
   the edge has the same.
5. Slip check: the attached anchor against the feature at the first,
   middle, last and worst frames, within 2 px at 1080 width.
   [judgment]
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

Slip within 2 px at all four sampled frames; no jitter; blur and skew
match the plate; the graphic or insert does not slide on a pan.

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
