# Video from a still, or between frames

Verified: 2026-12-14

The default route for any clip with the client's product, food,
premises or people. A still fixes the look; the animation moves it.
A still step is usually cheaper than the animation step, but read
the estimate rather than assume [judgment]. Both are steps of the
same piece (attempt-budget.md): worst case four paid calls.

## Steps

1. Accept the still: it passes judging.md and shows everything the
   clip will move. Anything the clip needs that the still lacks is
   a fault in the still: fix the still, not the clip request.
2. Make the still at the clip's own shape. Output framing follows the
   start image [S15][S17600]; never recut a still to another ratio.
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

- One subject motion and one camera move at most. The Seedance
  guide asks for a single type of camera movement per shot and for
  slow, gentle, continuous movement [S23].
- Do not state timings inside the prompt: the same guide says
  precise timing is unstable [S23].
- Exclusions: Seedance has no exclusion field in its schema
  [S15]; its own guide gives constraint wording inside the prompt:
  "keep it subtitle-free", "do not generate a logo", "do not
  generate a watermark" [S23]. Use that wording on Seedance.
  Kling 3.0 and Kling O3 have no exclusion field in their schemas
  [S19][S20]; the page read for Kling's guide gives no exclusion
  wording for them, so keep the request positive. [judgment]
- Portrait clips: the Seedance guide says subtitles appear more often
  in portrait than landscape, cannot be avoided 100 per cent, and
  that text in a reference image should be removed first [S23].
  Check frames for subtitles on every portrait result; do not
  reference images that contain text.

## First and last frames

Use a last frame when the piece must end on a given picture.

- Both frames show the same scene, light and shape. Frames that
  differ in more than one thing make the model invent a morph.
  [judgment]
- The prompt describes the move between them, not either frame.
- A last frame never contains words; the renderer adds them.
- Fields: `end_image_url` (Seedance 2.0) [S15][S17600]; `last_image_url`
  (Kling 3.0) [S19][S17604]; `last_frame_url` (Kling O3)
  [S20][S17605].

## Loops

A clip that loops cleanly ends where it began.

- Video: use the same still as first and last frame, with a gentle, cyclical
  motion (light drifting and returning, steam in a steady column, a slow
  sway). Both Seedance 2.0 and Kling 3.0 accept a last frame [S15][S19].
  Whether the motion returns exactly is for the viewer's report if sure,
  otherwise a measured check; the analysis can show the first and last frame
  difference score near zero but not smoothness of the join. [judgment]
- Or loop in the edit: play forward then reverse, or cross-fade the
  last second over the first. This costs no paid call and is
  editing work (video-production pack). [judgment]
- Never ask the model to "loop": there is no such field in the
  schemas read.

## Edit and extend

Seedance 2.5 offers video edit and extend workflows [S32][S17609];
`duration` for extend is 4 to 30 seconds [S17611]; Cinema
Studio's page says editing and extension use those endpoints [S35].
An edit or extend call is a paid step. It is made only if the
piece's header listed it before the first call, with its two
attempts in the worst case (attempt-budget.md). It cannot be added
after a failure to rescue a clip. Extension suits one continuous
scene; for turning points cut separate clips (segmented stitching)
[S23].

## Sequences longer than one shot (the 15-second case)

1. Plan shots on paper first: each shot one action, one camera
   move, 3 to 5 seconds, with the still it starts from. [judgment]
2. Choose the route:
   - One multi-shot call (Kling 3.0: 1 to 6 shots, each 1 to 15
     seconds, prompts of at most 512 characters, durations summed
     [S18][S17603]) when the shots share one scene and one start image. It is
     one step and one attempt, so its worst case is two paid calls.
     The shots cannot be retried singly: a failed shot fails the
     call, and the whole call is billed for the summed length.
   - Several separate clips when shots differ in scene or start
     image: each is its own step with its own two attempts, and the piece's
     ceiling covers the sum.
3. Count the worst case before the first call (attempt-budget.md):
   two paid calls per step. Five clips each from its own still are
   ten steps: up to twenty calls. One multi-shot call from one start
   image is two steps (the still and the call): up to four calls.
   The ceiling stays twice the piece's estimate either way; what
   changes is how many calls the header declares and how a failure
   falls: one bad clip costs one retry of that clip, one bad shot
   costs a retry of the whole multi-shot call. Choose by that, or
   take a template route (fallbacks.md).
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
- Step 2: Seedance 2.0 image to video; `image_url` the plate;
  `duration` 5; `resolution` 1080p; `generate_audio` false [S15][S17600].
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
- A sequence of shots from one start image: one multi-shot call when the
  shots share a scene and one failure may fail them all; separate clips
  when scenes differ, so a bad shot costs one retry.
- A plate that will take a renderer overlay: fixed camera; a move only
  when the overlay moves with it.
- Never ask for an object the still lacks, and never write timings
  inside the prompt: the Seedance guide calls precise timing unstable.
