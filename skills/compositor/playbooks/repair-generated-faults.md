# Playbook: repair generated faults

Verified: 2026-12-06

## Trigger

A generated picture or film has a fault that the Quality Reviewer
accepted as repairable, or that appeared between shots: flicker,
boiling texture, a warped limb, a melting edge, a changed detail
between frames, banding, a plastic skin.

## Inputs

The accepted asset, its `accept` rows and the reviewer's note, the
shot's place in the `rough-cut`, the `generation-plan` row (model,
settings, seed).

## Steps

1. Name the fault in measurable terms, with frames: where it starts,
   where it ends, how large. "It looks odd" is not a name.
2. Decide the class and the first remedy:
   - **flicker** (luminance or colour pulsing): measure the luminance
     series of the shot; a steady scene should vary less than 2 per
     cent frame to frame outside real light changes. [judgment]
     Remedy: temporal denoise at low strength or a de-flicker; check
     that real detail does not smear.
   - **boiling texture** (surface detail crawling): a temporal denoise
     or a held still plate under the texture; or replace the area by a
     tracked still.
   - **banding** in a sky or a wall [S14]: add noise or dither at 0.5
     to 1 per cent before encoding [S15]; render at 10 bits where the
     chain allows.
   - **warped hand, limb or object**: not repairable by a filter. Cut
     to a frame range where it is right (ask the Film Editor), mask a
     good frame over the bad ones if the subject is still, or change
     the shot.
   - **drift** (a detail changes between frames: a ring, a pattern, a
     sleeve): a tracked still of the good detail laid over the range.
   - **plastic skin**: not a compositor's fix; leave to the Colourist's
     skin work or a new shot.
3. Choose the route with who-does-the-work. Faces of real people and
   hero faces in a leading piece are never repaired: a new take.
4. Repair, then compare before and after at 100 per cent and at phone
   size. Done when the fault no longer shows at normal speed and
   nothing new was made.
5. Count the cost: if the repair takes longer than a new attempt would
   cost, say so and recommend the attempt (the second attempt rules
   belong to the Generation Specialist: ask, do not judge).

## Choosing

- Flicker: temporal denoise or de-flicker at low strength; fits steady
  scenes, smears fast detail.
- Boiling texture: a held still plate or a tracked still; fits a flat
  surface, not a moving one.
- Banding: noise or dither 0.5 to 1 per cent and 10 bits; fits sky and
  wall; check after the encode.
- Warped hand or limb, plastic skin: not a filter job; cut, mask a good
  frame, or change the shot.
- Hero or real face: a new take, never a repair.
Near alternative: a new attempt; cheaper than a repair that takes
longer than the attempt, which the Generation Specialist judges.

## Decision points

- Fault affects more than a quarter of the shot's duration: change the
  shot. [judgment]
- The same fault in several shots of one model run: report the run
  to the Creative Director, not shot by shot.
- A smoothing that removes pores or fabric weave to hide boiling: the
  texture of the whole is worse than the fault; do not.

## Quality gate

Fault gone at normal speed and in a frame step; the area's grain and
detail match the rest; no halo from the repair; repaired frames listed.

## Output

Row in the `composite-pass` with the fault named, the frames, the
method, before and after.

## Failure modes

- Denoise strong enough to remove all texture: a waxy look.
- A held still that looks frozen against a living background.
- A repair that fixes one shot and breaks continuity with the next.
- Treating a model's habit as a one-off.

## Effort

Flicker or banding: 20 minutes. A tracked still patch: 1 to 2 hours.
Hero face: a new take; ask for time. [judgment]
