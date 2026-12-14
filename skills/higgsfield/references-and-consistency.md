# References and consistency

Verified: 2026-12-10

Read this when a product, face, place or style must stay the same
across outputs. Limits are from the schemas; method is judgment.

## What each route can hold

- Seedance 2.5 reference-to-video: up to 30 pictures, 10 videos, 10
  audio files, 50 items in all [S15]. Image-to-video: one picture and
  an optional last frame [S16].
- Cinema Studio 4.0: the same 30, 10, 10 with prompt tokens [S27].
- Genjutsu: 1 to 8 subject pictures and one motion video [S28].
- Marketing Studio: up to 16 pictures [S33]. Ads Studio: up to 10
  [S29]. Soul: a trained Soul ID by `custom_reference_id` [S32][S34].
- Happy Wan: up to 50 reference images, 10 videos, 10 audio clips
  (model catalogue, dated 2026-12-07 and 2026-12-10). Do not apply
  this cap to Wan 3.0 or other models; read each model's own page.
- Ad Multiplier recreate: one source ad of 4 to 30 s and up to 20
  images (model page, dated 2026-12-10). Marketing Studio Image
  DTC Ads: up to 14 images and 4 products (same date).
- There is no per-shot character limit on any page read. Do not write
  one. The limit that bites is the picture cap above and the prompt
  length cap of the model (prompting-video.md) [judgment].
- Reference guidance, not a guarantee: Higgsfield says exact
  preservation of a product, label or text is not guaranteed [S29].

## Building a reference set

1. Product: three clean views (front, three-quarter, back), neutral
   background, even light, at least 1500 px, no reflections of people,
   no watermarks. Add one in-context photo for scale.
2. Face: only a consented person or an invented character; three to
   six sharp pictures, varied angle and light, same age and hair.
3. Place: two wide, one detail; no people.
4. Style: two or three frames that carry the grade, not logos.
5. Name each file for its role and keep the order stable: lists are
   ordered [S15].
Done when every reference passes the checklist and a one-shot test
(image-to-video on the product alone) keeps the label legible.

## Turnaround sheet: which model makes it

Soul 2.0 makes the first anchor picture of a new person. It does not
keep a face from a reference. The turnaround (front, three-quarter,
profile, back, full body) is made from the approved anchor with
Seedream 5.5, the catalogue's pick for a character sheet and a strict
edit (dated 2026-12-10). Check the sheet against the anchor before
any film shot uses it. Alternative for a trained face: Soul with the
`custom_reference_id`.

## Methods by need

- Same product in many scenes: reference-to-video with the three
  views; keep moves small.
- Same character in many shots: a still of the character made once,
  then used as `start_image` or reference everywhere; for a long-run
  character train a Soul ID and generate stills first, film second.
- Same look across a campaign: one style frame plus the same palette
  words; fix model and tier across the set.
- Exact label: never trust the model; composite the real packshot over
  a generated scene (compositor, template).

## Ordering and limits traps

- Counting: on Seedance 2.5 edit and extend the source video counts
  inside the ten-video cap [S17][S18].
- Pictures in the wrong role (a logo as subject) become the subject.
- Too many references dilutes each: use the fewest that carry the
  idea; ten rarely beats four [judgment].
- Public URLs only; `asset://` is rejected [S14].

## Consent and rights

Any person's likeness in a reference needs the person's written
consent; the Terms put that warranty on the user [S25]. Do not
reference third-party brand assets without the owner's permission.
Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Failure modes

- Label drifts after 3 seconds: shorten the clip, slow the move.
- Face changes between shots: restart from the same still, not from
  the previous clip's last frame.
- Unwanted reference object appears in the scene: remove it from the
  reference or say "do not include" is not available: crop it.

## Choosing

Re-read 2026-12-14 [S17443][S17437]:

- A person who must look the same across 20 shots: Soul ID trained on
  up to 100 images, one family per `model_version`.
- A product with a logo: reference images in a reference-to-video
  route, up to 30 images on Seedance 2.5.
- A scene where a prop must repeat: image-to-video from the same
  keyframe, not a new prompt each time.
- Not suited: a reference of a real person without written consent;
  see the consent part above.
