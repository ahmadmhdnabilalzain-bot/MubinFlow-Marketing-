# Product fidelity with generated video and pictures

Verified: 2026-12-14

A real pack, label and logo stay true. This is the strongest rule of
the pack and it is a hard gate: a frame in which the product's shape,
label or colour is wrong is a failed attempt, however good the rest is
(judging.md, gate 3). Route first: route-decision.md.

## The order of preference

1. Hold the real photograph. The pack shot is the client's photograph,
   composited or held still by the renderer while the scene moves
   around it (plate and composite, still-requests.md). The product
   cannot drift because no model draws it.
2. Image to video from the client's own photograph, never text to
   video, when the product itself must move (video-from-image.md).
   Short, slow, one move, and the label area judged in motion.
3. Reference-based generation from the client's pictures, when the
   shot cannot hold the photograph (the product poured, held, in
   use). It carries the highest risk of drift.
4. Never: a product, pack or logo from a text description alone.

## The label, the logo, the print

- The label is never generated as text. Models misspell and distort
  lettering (never-in-a-request.md). Real print comes only from the
  client's photograph or from the renderer laid over it.
- Keep the label area out of motion: face the pack forward and
  still, or composite it after the clip.
- Name what must not change in the request: shape, colour, printed
  design, proportions, label position (`must_remain` on the sheet).
- Do not attach a reference that contains other text unless it is the
  client's own pack: text in a reference can come back as
  subtitles [S23].
- Colour: models drift on exact colours. The grade and the renderer
  fix brand colour; never judge brand colour on a generated frame.

## What each listed model does with a reference image

The pages give what each field accepts. How faithfully a label
survives is not stated by any page: judge it in the frames [judgment].

- Seedance 2.0 image to video: `image_url` is the first frame and
  framing follows it; `end_image_url` is an optional last frame
  [S15][S17600]. The strongest hold on the pack's look, because the first
  frame is the photograph itself. [judgment]
- Seedance 2.0 reference to video: 1 to 9 images, 1 to 3 videos, 1 to
  3 audio files; assets are named by label in the prompt; put the one
  needing the most precise reference first
  [S17][S23][S17602][S17630]. It re-draws
  the subject from the references, so the label may drift.
- Seedance 2.5: text, image, reference, video-edit and extend workflows
  [S32][S17609];
  the host's list gives fields.
- Kling 3.0 image to video: `image_url` first frame, optional
  `last_image_url`; `elements` are Kling element ids the account owns
  [S19][S18][S17604]. First-frame hold as with Seedance.
- Kling O3: first and last frame, image reference and video edit; a
  video edit takes up to four images and four elements
  [S20][S44][S34][S17612].
- Marketing Studio Image: edits from up to 16 images; with enhancement
  on, the product comes first and needs a preset [S22][S17607]. A good
  choice for a plate or a product in a new scene.
- Grok Image 2.0: up to ten references for editing [S47][S17616].
- Soul 2: a character reference for a person, not a product
  reference [S21].
- Cinema Studio 4.0: up to 30 images, 10 videos, 10 audio files
  [S35]; references are named by tokens in the prompt.
- Genjutsu object swap: replaces an object in a source video using
  1 to 8 images [S42]; it redraws the object, so a real pack is
  judged as for any generation.

## Pre-flight for a product shot

All of these pass or the request is not sent (preflight.md):

1. The reference is the client's photograph, measured as sharp, the
   product filling most of the frame, label visible.
2. Route is 1 or 2 in the order above; 3 only if both fail the shot.
3. `must_remain` names shape, colour, print and position.
4. The label area is still, or composited later.
5. The first frame of any clip is the accepted photograph or plate.
6. Camera locked when an overlay will be laid on it (video-from-image.md).

## Judging a product shot from frames

Inputs: the reference, sampled frames across the whole length, the
viewer's report on fidelity in motion (judging.md).

- Shape, proportions, colour family and label position against the
  reference in every sampled frame. Any frame in which they are
  wrong fails the attempt: no averaging, no "mostly right".
- Print and label: legible and identical where the samples show it; a
  soft or shifted label is a fail.
- The viewer is sure the product stays true while it moves; unsure or
  absent holds the piece until the viewer is sure.
- Frames between samples are not proved by the samples: say so.

## Failure modes

- Text to video for a real product.
- Accepting a "close enough" label.
- A reference with someone else's text or a stranger's face.
- Animating the pack when it could stay still.
- Fixing brand colour by wording instead of the renderer.

## Choosing

- The real photograph exists and the product does not need to move:
  hold it and move the scene around it; no model draws the pack.
- The product must move (poured, turned): image to video from the
  client's photograph, short, one move, label judged in motion.
- Only references exist (a worn item, a hand-held pack): reference
  generation, with the label added by the renderer afterwards; expect
  one attempt in two to fail the label gate.
- Never take a model for its label fidelity: no vendor page states it,
  so the frames decide on every attempt (judging.md, gate 3).
- A product drawn from words alone is never chosen; stop and ask the
  client for photographs.
