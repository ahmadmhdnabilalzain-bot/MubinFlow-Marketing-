# Video from a still, or between frames

Verified: 2026-12-06

The default route for any clip that shows the client's product,
food, premises or people. The cheap step (a still) fixes the look;
the dear step (motion) only moves it. Check the still against the
brief and the client's photo before it is animated.

## Steps

1. Accept the still first: the judging.md checks pass on it, and it
   is the client's own photo or an accepted generated still. Done
   when its sheet says accepted.
2. Crop or generate the still at the aspect ratio of the clip. The
   model's output framing follows the image: Seedance 2.0 image to
   video says framing follows `image_url` [S15].
3. Write the request as motion only: describe movement and do not
   re-describe the picture. Kling's own guide page covers text to
   video only; this rule comes from practice. [judgment]
4. Choose length and sound flags (below).
5. Run the pre-flight (preflight.md), then submit.

## Anatomy of an image-to-video request

Order: what moves and how, camera move, speed, what stays still,
what must not appear. Example shape: "The steam rises slowly. The
camera pushes in slightly. Everything else stays still."

- State what must stay unchanged: product shape, label area, pose.
  The Seedance guide says parts of an edit not mentioned remain
  unchanged [S23]; for generation, say it anyway. [judgment]
- One movement of the subject, one of the camera, at most.
- Name no new objects. New objects arrive unlabelled and wrong.
- Prefer atmospheric motion (light, steam, fabric, water at rest,
  slow camera) to body motion. [judgment]

## Parameters (Higgsfield)

- Seedance 2.0 image to video: `image_url` required and public;
  `prompt` optional; `end_image_url` optional last frame; `duration`
  4 to 15; `resolution` 480p to 4k, default 720p;
  `generate_audio` default true [S15]. Media URLs must be public;
  `asset://` references are rejected [S15].
- Seedance 2.5 offers text, image, reference, video edit and extend
  workflows [S32]; read its own page before use.
- Kling 3.0 image to video: `image_url` is the first frame and
  `last_image_url` the optional final frame; `duration` 3 to 15;
  `sound` default on; prompt non-empty, within 2,500 characters
  [S19].
- Kling O3 first and last frame: `first_frame_url` required,
  `last_frame_url` optional, `mode` std, pro or 4k, `sound` default
  off, shot prompts up to 512 characters [S20]. The field names
  differ from Kling 3.0: copy them from the page, never from memory.

## First and last frames

Use a last frame when the piece must end on a specific picture (the
logo card from the renderer, the product pack shot).

- Both frames are the same scene, same light and same aspect.
  Frames that differ in light or subject make the model invent a
  transformation: expect a morph. [judgment]
- The prompt describes the move between them, not either frame.
- If the frames differ in more than one thing (position and light and
  prop), change the frames, not the wording.
- Never make the last frame a picture with words in it. Words come
  from the renderer after the clip.

## Shot lengths

- Hook or reveal: 3 to 5 seconds. Product orbit or push-in: 4 to 6.
  Mood plate: 4 to 8. Longer than 8 seconds from one still drifts:
  plan a second still and a second component. [judgment]
- If the destination needs 15 seconds of one scene, make 3 shots of
  5 seconds and cut between them (editing). Three components still
  carry three budgets; the template route may be cheaper
  (fallbacks.md).

## Worked request (fictional client: Rimal Roastery)

Brief: 5-second vertical clip of the real coffee bag with a slow
push-in and rising steam from a cup beside it, for a Reel. Assets
held: the accepted still from still-requests.md, recut to 9:16.

- Model and mode: Seedance 2.0 image to video; `image_url` the 9:16
  still; duration 5; resolution 720p; `generate_audio` false [S15].
- Request text: "The steam above the cup rises slowly and curls
  to the left. The camera pushes in very slightly toward the bag.
  The bag, its printed design and its position stay exactly as in
  the picture. Fixed light. Leave out any new object, any hand, any
  text, any logo and any watermark."
- Why this lands: one subject motion, one camera move, an explicit
  list of what stays, audio off, minimum resolution for the Reel.
- Judge: first and last sampled frames against the still (bag
  shape and design position), shot boundaries (none expected),
  technical data (length 5, ratio 9:16).

## Failure modes

- Re-describing the picture: the model reads it as a request to
  change it.
- Animating an unaccepted still: the dear step then pays for the
  cheap step's mistake.
- Two sound sources: native sound on and a separate music track.
