# References and consistency

Verified: 2026-12-14

A real product stays the real product, a character stays the same
across pieces, and the look stays the client's. References are how a
request does that. Inputs are public HTTPS URLs supplied by the host
for files it stores; the agent never uploads a client's file itself
[S40] (model-parameters.md).

## What a reference can do, by model

- Marketing Studio Image: up to 16 image URLs for editing with
  enhancement off; with enhancement on, a preset and one or two
  images, product first [S22][S17607].
- Grok Image 2.0: up to ten image references [S14][S17616].
- Soul 2: a completed character reference the account owns
  (strength above 0, up to 1) and a seed [S21][S17606].
- Seedance 2.0 reference to video: 1 to 9 images, 1 to 3 videos, 1
  to 3 audio files; audio alone is not enough; do not mix with
  `image_url` [S17][S17602].
- Kling 3.0: `elements` are Kling element ids the account owns
  [S18].
- Cinema Studio 4.0: up to 30 images, 10 videos, 10 audio files, 50
  items in all [S35][S17608].

## Counting

A reference set is a piece whose header states how many images it
holds; each image is a step with two attempts at most, so a set of
six images has a worst case of twelve calls. Training a character
(Soul ID) and any finetune are steps in the header too
(attempt-budget.md). An accepted, stored reference set costs nothing
to reuse; an image cannot be added to it later.

## Rules

1. Real product: the reference is the client's photograph. Say
   "keep exactly as in image 1". Product truth for printed packs
   starts at plate and composite (still-requests.md).
2. A real person or voice: only with consent on file
   (`video-production/permits-and-consent.md`).
3. A character who is not a real person: make one reference set,
   have it accepted (by the viewer's report if sure, otherwise a
   person), and attach it to every later piece. Do not describe the
   character afresh each time. The agent cannot accept it alone.
4. Reference by position or label, consistently. The Seedance guide
   binds each subject to an asset with a label and says to use the
   same label every time [S23]; bind several assets of one subject
   to one label [S23].
5. For a character, the Seedance guide recommends a headshot plus a
   full-body photo, and warns that multi-view character sheets can
   be read as several people and worsen identity drift [S23].
6. Put the assets needing the most precise reference first [S23].
7. Express spatial relations through a reference image rather than
   long text where possible [S23].
8. Remove text from reference images first when it is not essential:
   the Seedance guide says text in references can reappear as
   subtitles [S23].
9. One style reference per request. [judgment]

## Quality of a reference (check before attaching)

All of these are craft thresholds [judgment]:

- Product photo: the product fills most of the frame, sharp, even
  light, no cut-off edges. (Half the frame is a floor.)
- Size at least the output size; never upscale a reference.
- Format: JPEG, PNG or WebP for Marketing Studio [S22].
- Evidence: the analysis's technical data for each file. If absent:
  "reference not measured", stop for that reference.
- If the only photo is poor, the route is a template render or a new
  photo from the client (fallbacks.md).

## Consistency across pieces

- Keep one record per product or character: the accepted reference
  files, the model and mode, the seed where there is one, and the
  request text. Reuse all of them; change only what the brief
  changes.
- Seeds, by model: Soul 2 has one (1 to 1,000,000) [S21][S17606];
  speech has one, best
  effort and not guaranteed [S9]; music has one on the composition-plan route
  only: it cannot be used with a prompt [S38]; Seedance 2.0, Kling 3.0, Kling
  O3 and Marketing Studio Image have none in their schemas
  [S15][S18][S20][S22][S17600][S17603]. A seed narrows variation;
  never promise an identical
  result.
- Keep the same model between pieces of one series: a different
  model changes the face. [judgment]
- Series look: one style sentence, reused word for word. [judgment]
- A trained character of a real person's images is that person's
  likeness: consent first; never train one without it.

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
   environment, the character set (headshot plus full body [S23]),
   and a still of the props in place. Reuse the same files in every
   shot of the sequence.
3. Shots that share a scene start from one accepted still or from the
   last frame of the previous shot, so positions carry over; a last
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
  reference set and style sentence; a trained character only with the
  person's consent on file.
- A place or prop that must repeat: a real photograph composited, not
  a reference; references hold a look, not an exact object.
- Choose the reference route by what the model accepts: Seedance for
  mixed image, video and audio; Marketing Studio for product edits;
  Kling elements only for ids the account owns.
- Never promise identical results from a seed or a reference; promise a
  set judged against the sheet.
