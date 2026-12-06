# References and consistency

Verified: 2026-12-06

A real product stays the real product, a character stays the same
person across pieces, and the look stays the client's. References
are how a request does that; wording alone does not.

## What a reference can do, by model

- Marketing Studio Image: up to 16 image URLs for editing; with
  prompt enhancement on, one or two images, product first and an
  optional person or model reference second [S22].
- Grok Image 2.0: up to ten image references [S14].
- Soul 2: a completed character reference owned by the account, with
  `custom_reference_strength` above 0 and up to 1; a seed [S21].
- Seedance 2.0 reference to video: 1 to 9 images, 1 to 3 videos, 1
  to 3 audio files; audio alone does not satisfy the requirement;
  do not mix reference arrays with `image_url` [S17].
- Kling 3.0: `elements` are Kling element ids that must belong to
  the account [S18].
- Cinema Studio 4.0: up to 30 images, 10 videos and 10 audio
  references, 50 items at most [S13].

## Rules

1. Real product: the reference is the client's photograph, at
   usable quality (below). Say "keep exactly as in image 1".
2. Real person: only with consent on file for that use and
   that medium (never-in-a-request.md).
3. A character who is not a real person: create one reference
   image set once, accept it, and attach it to every later piece.
   Do not describe the character afresh each time.
4. Reference by position or label, consistently. The Seedance guide
   binds each subject to an asset with a label and says to use the
   same label every time the subject is mentioned [S23]. Black Forest
   Labs refers to inputs by position ("image 1") [S28].
5. When several assets show the same subject, bind them to one label
   [S23].
6. Keep descriptions short and free of conflict; where possible
   express spatial relations through a reference image rather than
   words [S23].
7. One style reference per request. Two competing style references
   average into neither. [judgment]

## Quality of a reference (check before attaching)

- Product photo: product fills at least half the frame, sharp, even
  light, no cut-off edges, not a screenshot of a screenshot. [judgment]
- Resolution at least the size you will request; never upscale a
  reference to meet a minimum. [judgment]
- Format: Marketing Studio accepts JPEG, PNG and WebP and
  normalises oversized ones [S22]. URLs must be public [S15].
- If the only photo is poor, the route is a template render or a
  new photo from a person, not a generation (fallbacks.md).
- Label and pack text in the reference may drift in motion. If it
  matters, shorten the clip or cover the area with the renderer's
  real overlay.

## Consistency across pieces

- Keep one record per product or character: the accepted reference
  files, the model and mode that produced the accepted piece, the
  seed where the model has one, and the request text. Reuse all of
  them in the next piece; change only what the new brief changes.
- Seeds: Soul 2 takes a seed of 1 to 1,000,000 [S21]. ElevenLabs
  speech takes a seed, but its page says determinism is not
  guaranteed [S9]. A seed narrows variation; it does not guarantee a
  repeat. Never promise the client an identical result. [judgment]
- Keep the same model between pieces of one series. Moving a
  character to another model changes the face even with the same
  reference. [judgment]
- Series look: write one style sentence once (light, palette, lens)
  and reuse it word for word.
- A trained character (Soul ID) is a likeness of whoever the
  images show: treat it as a real person's likeness when the images
  are of a real person, and never train one without consent.

## Failure modes

- Describing the product in words while also attaching a photo; the
  two disagree and the model picks one.
- Many references of mixed lighting: the model blends them.
- Treating a seed as a guarantee.
- A reference that includes a visible stranger's face: faces in a
  reference count as faces submitted; see never-in-a-request.md.
