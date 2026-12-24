# Playbook: generated film

Verified: 2026-12-10.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: films whose pictures come from a generation service and
are assembled and finished in Blender. Generation itself is in
[media-generation](../media-generation/SKILL.md); this file is the
finish. Example client: Sahaab Skin Clinic, a 15-second mood film
for a brand piece; medical claims and before-and-after imagery are
restricted and a doctor reviews content.

Fits: films whose pictures come from a generation service and are assembled
and finished in Blender.

Not for: the generation itself, which is media-generation; this file is the
finish only.

## Trigger

A set of approved clips or stills from the generation specialist,
with the prompt, model, date and licence record.

## Engine today

- Supported: trimming, reframing, joins, a global grade per clip
  and film, layers (type, logo, a real product packshot), sound,
  export.
- Not yet: denoising and stabilising generated clips; a grade in a
  mask to fix one object. Fix in generation or replace a shot.

## Steps

1. **Intake and truth check.** List each clip with duration, frame
   rate, size and flaws. Reject clips with distorted hands, faces,
   text or physics; do not hide them. Done when each clip is `use`,
   `fix`, or `reject`.
2. **Conform**: frame rate to the project; size with a plain
   resize only, never a generation upscaler (5ay); resampling inside
   the sequencer softens.
3. **Match**: grade every clip to one reference frame; clips from
   one model can differ in contrast and colour from shot to shot.
   Done when three skin or sky samples agree within a tolerance you
   state. [judgment]
4. **Real product by layer.** Hold the client's product from their
   photograph and generate the scene around it; a model redraws it from
   references only when the photograph cannot be held, every frame checked
   (4cq, 5ad). Never from words alone. Show the real packshot as a layer
   over the generated scene (media-generation `product-fidelity.md`).
5. **Real text by layer.** Generated text is garbled; cover or
   replace on-screen text with layers made outside (Arabic via
   arabic-and-uae.md).
6. **Unify**: grain at 5 to 10% over the whole film, one view, one
   grade; fine-grained texture hides synthetic smoothness.
   [judgment]
7. **Pace**: generated clips are short (5 to 10 s); cut at
   2 to 4 seconds a shot; the motion's best second is usually the
   middle; trim the first and last half second. [judgment]
8. **Sound**: composed or licensed sound by the sound designer; no generated
   music in a client piece;
   music licence recorded.
9. **Disclosure**: label as the platform and the law require
   ([compliance](../compliance/SKILL.md) content-types and
   disclosure); done when the label text is a layer in the film or
   in the post.
10. **Deliver.**

## Decision points

- **A person's likeness**: a real person's face or voice needs
  consent; a generated look-alike of a real person is refused.
- **Medical or before-and-after**: not generated for a clinic;
  the client's own doctor approves every claim; we avoid
  clinical claims.
- **Flicker**: reduce by a shorter shot, a dissolve over the worst
  frames, or regenerate; not by blur.
- **Consistent character across clips**: needs the same reference
  frames; if drift is visible, cut away between the shots.

## Quality gate

Every rejected flaw is logged; the product in frame equals the real
one; text is a layer; the licence and disclosure are recorded;
frames compared to the references by the Gemini watching note
(judging-a-finish.md). Believability is `viewer-or-check`.

## Output

Master, exports, the log of clips used, with prompt, model, date and
licence reference.

## Failure modes

- A plastic look: no grain, uniform sharpness; add grain, soften
  selectively.
- Colour jumps between clips: no match grade.
- Morphing at joins: use a cut, not a dissolve.
- Hands and text slip through: look at every frame at 100% on a
  second pass.

## Effort

A 15-second film: 3 to 5 hours of agent work after clips arrive.
[judgment]

## Choosing

Deepened 2026-12-14.

- Approved generated clips to finish: grade, stabilise flicker,
  assemble and add sound here and in FFmpeg; not regenerate to fix
  a grade.
- Flicker: a shorter shot, a dissolve over the worst frames, or
  regenerate; not blur, which smears the picture.
- A person's face or voice: consent and a record first; a generated
  look-alike of a real person is refused.
- Medical or before-and-after claims: not generated at all.
- Near alternative: live footage, when the claim needs a real
  product or a real person.
