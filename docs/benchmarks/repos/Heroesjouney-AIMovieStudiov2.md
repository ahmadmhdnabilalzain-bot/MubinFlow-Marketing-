# Heroesjouney/AIMovieStudiov2

Read: 2026-12-11, README, CHANGELOG head, licence, directory listing
and the prompt builder's function list on a shallow copy. Nothing run,
installed or copied. **Licence is AGPL-3.0: ideas only, never code.**

## What it is

A browser filmmaking workstation (Next.js front end, FastAPI back
end). You place a camera in a 3D stage, generate storyboard pictures,
turn them into clips, add dialogue and audio, and export a timeline.
It is model-agnostic through a driver layer: local ComfyUI, fal or
Replicate.

## Facts

- Maker: Nathan McConnell, a film camera assistant and
  virtual-production specialist (per the README); one named author.
- Stars: 221 (forks 38)
- Last push: 2026-12-06 (the default-branch head I read dates from 2026-11-15)
- Created: 2026-08-05
- Licence: AGPL-3.0 (file read). The README adds that closed
  commercial use needs a paid commercial licence.
- Reuse: **Ideas only.** No code, no prompt text, no workflow files

## What it does well

- The maker comes from real sets. It shows: 180-degree-rule warnings
  in the 3D stage, compass directions, a field-of-view cone, focal
  length and 2.39:1 settings.
- **Reference order is fixed and written into the prompt.** Establishing
  frame first, then location, then characters and props, then linked
  pictures. The prompt then says which input slot holds what ("picture
  1 gives the setting and composition, picture 2 the person"). A model
  with three slots fails loudly when given four; it never silently
  drops one.
- **Last frame becomes next first frame**, three ways: automatic,
  a button, or a multi-segment "long take" that interpolates between
  keyframe pairs (first and last frame to video) and stitches with
  ffmpeg.
- **Scene prefix.** Scene description, time of day, mood, lighting and
  character names are prepended to every segment so all share one
  identity, with an opt-out for freestyle.
- Capability flags (image to image, number of reference slots) are read
  from the real workflow, not hard-coded.
- Screenplay import (Fountain, Final Draft) infers time of day, mood
  and lighting per scene.
- Honest status: marked "work in progress" and "experimental" in the
  README, and "retake failed shots" is a first-class action.

## Method and prompt pattern it teaches

- A **continuity recipe**: an ordered list of reference assets per shot
  plus a sentence that maps each picture to its role. Same idea as our
  reference roles, with the order made deterministic.
- A **structured prompt form for one maker's model** and a tag syntax
  that converts "@character says: ..." into that model's own subject
  and dialogue format (listed in the function names; we did not copy
  the text).
- **Previs before spend**: block the camera move in 3D, render it as a
  rough clip, reuse it as a motion reference and a depth pass.

## New against our pack

- We already have reference roles, first and last frame, camera words.
  New to us: the fixed reference **order** with an in-prompt slot map,
  the scene-prefix rule for chained segments, the previs-as-motion
  reference idea, and the 180-degree and eyeline checks as a pre-spend
  test.
- Their H3 structured prompt overlaps our MiniMax dialect file;
  DV4 and the dialect files remain the authority, from the maker's pages.

## Wrong or unproven

- Pre-release, "expect breaking changes" in its own words. Several
  headline features are experimental: long take, 3D previs, camera
  trajectory to conditioning (unchecked boxes in its roadmap).
- Quality of results is shown by screenshots, not by tests I could
  see. I ran nothing.
- Local ComfyUI needs large model files; cloud paths need keys. Neither
  tried.
- AGPL plus a paid commercial licence means even a reading-based
  rewrite should be in our words and our structure, not theirs.

## Verdict: adapt (ideas only, AGPL)

1. Fixed reference order plus slot map sentence: add to
   `skills/generation-specialist/frameworks/reference-roles.md`.
2. Scene prefix for chained segments: add to `prompt-method.md`
   layer 3 or the film chain notes.
3. Previs and 180-degree and eyeline check before spend: add to
   `playbooks/design-a-shot.md` as a pre-spend check.

Do not use the code, workflow JSON or prompt strings.
