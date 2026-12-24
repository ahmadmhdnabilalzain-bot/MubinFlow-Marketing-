# Product fidelity with generated video and pictures

Verified: 2026-12-14

No Claude call receives frames of a video (4ox): a film is judged by the
code-measured figures, the watching note and the maker's own record. Only
a cropped still of an on-screen Arabic caption is the exception.
Gemini never reads Arabic.

A real pack, label and logo stay true. This is the strongest rule of
the pack and it is a hard gate: a still, or a moment of a film, in
which the product's shape, label or colour is wrong is a failed attempt,
however good the rest is (judging.md, gate 3). Route first:
route-decision.md.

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
  subtitles.
- Colour: models drift on exact colours. The grade and the renderer
  fix brand colour; never judge brand colour on a generated frame.

## What each listed model does with a reference image

How faithfully a label survives is not stated by any page: judge a still
directly and a film by the watching note [judgment].

- Happy Wan image to video: the photograph is the first frame and
  framing follows it; an optional last frame is allowed. The
  strongest hold on the pack's look, because the first frame is the
  photograph itself. [judgment]
- Reference to video (Muse Video 2.0: up to 20 pictures, 5 videos, 5
  audio files; Happy Wan: up to 50, 10 and 10): assets are named by
  label in the prompt; put the one needing the most precise reference
  first. It re-draws the subject from the references, so the label
  may drift.
- Muse Video 2.0 image to video starts from the photograph and has no
  end frame: a real pack that must be exact is composited, or held as
  the first frame on either model and judged by the watching note.
- Video edit on either model redraws what it touches, so a real pack
  is judged as for any generation.

## Pre-flight for a product shot

All of these pass or the request is not sent (preflight.md):

1. The reference is the client's photograph, measured as sharp, the
   product filling most of the frame, label visible.
2. Route is 1 or 2 in the order above; 3 only if both fail the shot.
3. `must_remain` names shape, colour, print and position.
4. The label area is still, or composited later.
5. The first frame of any clip is the accepted photograph or plate.
6. Camera locked when an overlay will be laid on it (video-from-image.md).

## Judging a product shot in a film

Inputs: the reference, the watching note on fidelity in motion, the
code-measured figures and the request as the maker sent it (judging.md).

- Shape, proportions, colour family and label position against the
  reference. Any moment the note reports as wrong fails the attempt: no
  averaging, no "mostly right".
- Print and label: the note reports them legible and unchanged; a soft or
  shifted label is a fail.
- The note is sure the product stays true while it moves; unsure or absent
  holds the piece until it is sure.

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
  one attempt in two to fail the label gate. [judgment]
- Never take a model for its label fidelity: no vendor page states it,
  so the watching note decides on every
  attempt (judging.md, gate 3).
- A product drawn from words alone is never chosen; stop and ask the
  client for photographs.
