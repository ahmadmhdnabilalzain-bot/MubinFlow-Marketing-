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
Guidance for marketers, not legal advice; confirm with counsel before
acting.

## Failure modes

- Label drifts after 3 seconds: shorten the clip, slow the move.
- Face changes between shots: restart from the same still, not from
  the previous clip's last frame.
- Unwanted reference object appears in the scene: remove it from the
  reference or say "do not include" is not available: crop it.
