# Video from a still, or between frames

Verified: 2026-12-20

The default route for any clip with the client's product, food,
premises or people. A still fixes the look; the animation moves it.
A still step is usually cheaper than the animation step, but read
the estimate rather than assume [judgment]. Both are steps of the
same piece (attempt-budget.md): worst case four paid calls.

## Steps

Any paid film request waits for the prepared list of
[film-method.md](film-method.md).

1. Accept the still: it passes judging.md and shows everything the
   clip will move. Anything the clip needs that the still lacks is
   a fault in the still: fix the still, not the clip request.
2. Make the still at the clip's own shape. Output framing follows the
   start image; never recut a still to another ratio.
3. Write the clip request as motion only: what moves and how, the
   camera move, the speed, what stays still. The request names no
   object that is not already in the still: new objects arrive
   unlabelled and wrong. [judgment]
4. Set size, length, sound and tier explicitly (model-parameters.md);
   take the master from `skills/platform-specs/delivery-ceilings.md`.
5. Run preflight.md, then submit with a new idempotency key.

## Request anatomy

Order: start state; what moves and how; camera move (separate from
the subject's action); speed; end state where motion matters; what
stays; sound flag. Shape: "The steam rises slowly and curls left. The camera
pushes in very slightly. Everything else stays still."

- One subject motion and one camera move at most: a single type of
  camera movement per shot, and slow, gentle, continuous movement.
- Time ranges and timed shots are allowed on Muse Video 2 (Meta's
  guide, 2026-12-22); treat them as guidance, not exact cuts.
- Exclusions: neither film model is assumed to have an exclusion
  field; put constraint wording inside the prompt: "keep it
  subtitle-free", "do not generate a logo", "do not generate a
  watermark". [judgment]
- Portrait clips: subtitles appear more often in portrait than
  landscape and cannot be avoided 100 per cent; text in a reference
  image should be removed first.
  Check frames for subtitles on every portrait result; do not
  reference images that contain text.

## First and last frames

Use a last frame when the piece must end on a given picture.

- Both frames show the same scene, light and shape. Frames that
  differ in more than one thing make the model invent a morph.
  [judgment]
- The prompt describes the move between them, not either frame.
- A last frame never contains words; the renderer adds them.
- Muse Video 2 starts on the given picture in image-to-video, and
  takes opening, closing and middle keyframes by name in
  reference-to-video (read 2026-12-22:
  https://fal.ai/models/meta/muse-video-2/image-to-video;
  https://dev.meta.ai/docs/skills/muse-video-2-guide).
  Name no unwanted thing to it: say what is in the picture.

## Loops

A clip that loops cleanly ends where it began.

- Video: use the same still as first and last frame, with a gentle, cyclical
  motion (light drifting and returning, steam in a steady column, a slow
  sway). Happy Wan accepts a last frame.
  Whether the motion returns exactly is for the viewer's report if sure,
  otherwise a measured check; the analysis can show the first and last frame
  difference score near zero but not smoothness of the join. [judgment]
- Or loop in the edit: play forward then reverse, or cross-fade the
  last second over the first. This costs no paid call and is
  editing work (video-production pack). [judgment]
- Never ask the model to "loop": there is no such field.

## Edit and extend

Both film models offer video edit and extend workflows
(`frameworks/model-facts.md`).
An edit or extend call is a paid step. It is made only if the
piece's header listed it before the first call, with its two
attempts in the worst case (attempt-budget.md). It cannot be added
after a failure to rescue a clip. Extension suits one continuous
scene; for turning points cut separate clips (segmented stitching).

## Sequences longer than one shot (the 15-second case)

1. Plan shots on paper first: each shot one action, one camera
   move, 3 to 5 seconds, with the still it starts from. [judgment]
2. Choose the route. Both film models can carry several shots in
   one take (Happy Wan to 45 s, with time ranges): use it when one
   cast and world must hold. Otherwise each shot is its own step
   with its own two attempts, and the piece's ceiling covers the
   sum. Shots that share one scene may start from the same still.
3. Count the worst case before the first call (attempt-budget.md):
   two paid calls per step. Five clips each from its own still are
   ten steps: up to twenty calls. The ceiling stays twice the piece's
   estimate; one bad clip costs one retry of that clip. Declare the
   count in the header, or take a template route (fallbacks.md).
4. A long take cannot be checked for drift from sparse frames: the
   analysis samples frames, and a change between samples is
   invisible. Ask for the difference scores at full frame rate, and
   accept only when the viewer's report is sure about continuity or
   the reader panel has confirmed it (judging.md).
5. Cut and join in editing (video-production pack).

## Worked piece: the Reel clip (fictional client Rimal Roastery)

Brief: 5-second vertical clip, a cup of coffee with steam beside a
space where the renderer places the real bag and price. Piece: one
clip. Steps: (1) plate still, (2) animation. Worst case: 4 paid
calls. Route: plate and composite (still-requests.md).

- Step 1: the 9:16 plate still from still-requests.md, accepted.
- Step 2: image to video; here the kept results chose Happy Wan (a
  720p shot resized would also serve); the plate is the start frame;
  duration 5; resolution 1080p; audio off.
  Why 1080p: the tier named for the vertical master
  (model-parameters.md, sizes); not 4k.
- Camera: locked. The renderer later lays a static cut-out of the real
  pack into the clear space, and a camera move under a static overlay
  would slide the pack against the table. A plate that will take an
  overlay is shot with a fixed camera; a move is allowed only if the
  renderer applies the same move to the overlay. [judgment]
- Request: "The steam above the cup rises slowly in a steady column
  and curls gently to the left. Fixed camera. The cup, the table, the
  wall and the clear space stay exactly as in the picture. Fixed
  light. Keep it subtitle-free. Do not
  generate a logo. Do not generate a watermark."
- The request names only the cup and steam, which the still
  contains; no new object.
- Judge: first, middle and last frames vs the still for cup
  position and clear space (frames); shot boundaries none;
  technical data 5.0 s, 9:16, 1080p, no audio track; no subtitle
  in any frame. Smoothness and flicker of the steam: confirmed by
  the viewer's report if sure, otherwise a measured check (judging.md). The
  difference scores between consecutive frames at full frame rate
  show jumps, not whether the motion looks natural.

## People and movement

A shot with a person or a body in motion names the visible face cues
(eyes, brow, mouth, breath, blink, gaze target) and the beats of the
action (anticipation, contact, follow-through, recovery), one emotion
and one action per shot. Read
[performance-prompts.md](../video-editing/performance-prompts.md);
the reviewer reads
[performance-failures.md](../video-editing/performance-failures.md).

## Failure modes

- Animating an unaccepted still.
- Re-describing the picture.
- Asking for an object the still lacks.
- Two sound sources: native sound on and a separate track.

## Choosing

- The client's photograph exists: image to video from it, one motion and
  one camera move; the still is judged before motion is paid for.
- The clip must end on a given picture or loop: first and last frame
  (same scene and light), or loop in the edit at no cost.
- A sequence of shots: separate clips, so a bad shot costs one retry
  of that shot.
- A plate that will take a renderer overlay: fixed camera; a move only
  when the overlay moves with it.
- Never ask for an object the still lacks. Timings in a prompt are
  guidance, not exact cuts.
