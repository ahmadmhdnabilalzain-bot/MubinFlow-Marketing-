# References and consistency

Verified: 2026-12-14

A real product stays the real product, a character stays the same
across pieces, and the look stays the client's. References are how a
request does that. Inputs are public HTTPS URLs supplied by the host
for files it stores; the agent never uploads a client's file itself
(model-parameters.md).

## What a reference can do, by model

- Muse Video 2.0: up to 20 pictures, 5 videos and 5 audio files as
  references; image-to-video starts on a given frame, and a
  reference picture can be named as the opening or closing frame
  (read 2026-12-22: https://fal.ai/models/meta/muse-video-2/image-to-video;
  https://dev.meta.ai/docs/skills/muse-video-2-guide).
- Happy Wan: up to 50 pictures, 10 videos and 10 audio files; first
  and last frame.
- Nano Banana 3: up to 14 references with an optional hard mask
  [S17630] (official). Fields: `generation-specialist`,
  `frameworks/model-facts.md`.

### Nano Banana 3 reference roles

- Give each reference one role and say what not to copy: talent,
  palette, props, location; otherwise the wrong background or light
  bleeds in [S17630] (official). Name them "image 1", "image 2".
- Keeping a product the same: one clean, evenly lit photograph of the
  real product as the anchor, a straight-on studio shot where it
  exists [S17631] (official). Name the colour, fabric and strap, the
  details that make it recognisable, in every scene [S17634] (reported).
- Keeping a character the same: approve one master, then branch in
  one or two hops, pasting the same keep clause [S17630] (official).
  A swapped-out character came back different from round 3 in a
  chained test, and a distinctive mark (an ear notch) survived in 2 of
  15 takes [S17633] (reported): check likeness every time.

### A set that keeps one product and one person

For a carousel, a story run or an ad set in many sizes:

- Make two masters first and have them accepted: a clean product shot
  and a person (headshot plus full body). Every frame is made from
  those two, never from the previous frame; at most two hops
  [S17630] (official).
- Label them in every frame: image 1 the product, image 2 the person,
  with what not to copy; repeat the same keep clause word for word.
- Fix the camera, lens and light words across the set and change one
  thing a frame (scene, pose or crop) [S17630] (official).
- One ratio per placement: recompose a finished post into a 9:16 story
  by editing, keeping the product whole and space above and below for
  app overlays [S17632] (reported); upscale last.
- A walkthrough reports a face and a product held across many
  variants [S17635] (reported); a test saw a character change by
  round 3 [S17633] (reported). Lay the frames side by side and check.
- Words on frames are laid by the renderer (4qg), the same type on all.

## Counting

A reference set is a piece whose header states how many images it
holds; each image is a step with two attempts at most, so a set of
six images has a worst case of twelve calls. Making a character anchor
and any finetune are steps in the header too
(attempt-budget.md). An accepted, stored reference set costs nothing
to reuse; an image cannot be added to it later.

## Rules

1. Real product: the reference is the client's photograph. Say
   "keep exactly as in image 1". Product truth for printed packs
   starts at plate and composite (still-requests.md).
2. A real face: only with consent on file; a real voice is never cloned
   (`video-production/permits-and-consent.md`).
3. A character who is not a real person: make one reference set,
   have it accepted (by the viewer's report if sure, otherwise the
   reader panel), and attach it to every later piece. Do not describe the
   character afresh each time. The agent cannot accept it alone.
4. Reference by position or label, consistently: bind each subject
   to an asset with a label and use the same label every time; bind
   several assets of one subject to one label.
5. For a film on Muse Video 2, give several consistent views of the
   character (front, three-quarter, side, back, face close-up), on
   every clip (Meta's guide, 2026-12-22:
   https://dev.meta.ai/docs/skills/muse-video-2-guide).
   For pictures, a headshot plus a full-body photo; on some models
   multi-view
   character sheets can be read as several people and worsen identity
   drift.
6. Put the assets needing the most precise reference first.
7. Express spatial relations through a reference image rather than
   long text where possible.
8. Remove text from reference images first when it is not essential:
   text in references can reappear as subtitles.
9. One style reference per request. [judgment]

## Quality of a reference (check before attaching)

All of these are craft thresholds [judgment]:

- Product photo: the product fills most of the frame, sharp, even
  light, no cut-off edges. (Half the frame is a floor.)
- Size at least the output size; never upscale a reference.
- Format: JPEG, PNG or WebP.
- Evidence: the analysis's technical data for each file. If absent:
  "reference not measured", stop for that reference.
- If the only photo is poor, the route is a template render or a new
  photo from the client (fallbacks.md).

## Consistency across pieces

- Keep one record per product or character: the accepted reference
  files, the model and mode, the seed where there is one, and the
  request text. Reuse all of them; change only what the brief
  changes.
- Seeds, by model: speech has one, best
  effort and not guaranteed [S9]; music has one on the composition-plan route
  only: it cannot be used with a prompt [S38]; take a film model's seed
  only where the host's list gives one. A seed narrows variation;
  never promise an identical
  result.
- Keep the same model between pieces of one series where you can: a
  different model changes the face. Two models in one film are allowed
  with an identity check on the frames. [judgment]
- Series look: one style sentence, reused word for word. [judgment]
- A reference set made from a real person's images is that person's
  likeness: consent first; never make one without it.

## Continuity between shots: clothing, proportions, places, props

Faces and products are not the only things that drift. Between
separately generated shots these drift too: clothing, proportions,
the environment, props and where objects sit. All of this is
craft practice [judgment].

1. Keep a continuity sheet per sequence, written once: a fixed
   description of each person's clothing (garment, colour, material,
   one detail), body proportions (height against a fixed prop), the
   environment (the plate or still the shots share), each prop and
   where it sits at the start of each shot.
2. Hold it with references, not words alone: one accepted still of the
   environment, the character set (headshot plus full body),
   and a still of the props in place. Reuse the same files in every
   shot of the sequence.
3. Shots that share a scene start from one accepted still; only one
   unbroken movement starts from the previous last frame (at most two
   joins in a row; who a person is comes from the original pack), so positions
   carry over; a last
   frame that becomes the next start frame is a still and not a new
   generation.
4. Write each shot's `start_state` and `end_state` on the sheet and
   make the end state of one shot the start state of the next;
   mismatches are the cut's problem later.
5. Fixed descriptions are reused word for word in every request. A
   reworded description is a changed description.
6. Judge continuity in the frames: the first and last samples of each
   shot against the continuity sheet (judging.md).

When a shot cannot be matched, redesign the sequence rather than
spend a third try: cut away to a detail or a different angle, change
the order so the mismatch is never adjacent, use a plate and
composite route, or replace the shot with a still (fallbacks.md).
The redesign uses only steps the header holds. Two attempts at most
apply to the shot; the sequence is not retried as a whole.

## Failure modes

- Describing the product in words while a photo is attached.
- Mixed lighting across many references.
- Treating a seed as a guarantee.
- A visible stranger's face in a reference.

## Choosing

- One piece, one subject: a plain reference set of one to three clean
  views beats a large set; add images only for a fault the frames show.
- A character across a series: the same model, seed where it exists,
  reference set and style sentence; a real person only with their
  consent on file.
- A place or prop that must repeat: a real photograph composited, not
  a reference; references hold a look, not an exact object.
- Choose the reference route by what the model accepts: Muse Video 2.0
  or Happy Wan for mixed image, video and audio; Happy Wan when a
  first or last frame is also needed.
- Never promise identical results from a seed or a reference; promise a
  set judged against the sheet.
