# Playbook: brief enlargement and generated-footage repair

Verified: 2026-12-10

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

A generated or filmed shot is too small, too slow, or carries a fault
the bench cannot fix (a warped hand, a drifting label, boiling on a
face). The routes are the bench, a connected service as an asset of the
signed generation plan, or a new take. No person works a shot and no
upscaler or frame-adding model is used (4pa, 5ay).

## Order of work

1. Re-make first ([enlargement framework](
   ../frameworks/enlargement-and-added-frames.md), rule 1): a new run
   at the right size beats an enlargement.
2. If not, a plain resize (720p into 1080p) or a change of shot.
3. Write what the result must be; check two seconds first.
4. Accept or reject with [accept returned work](accept-returned-work.md).

## Enlargement and rate check

- Films: no generation upscaler and nothing past 1080p; a small film
  shot is enlarged by a plain resize (4pa, 5ay).
- Make a still at the size needed. Upscale only a finished still, for print
  past the model's largest size, last, inventing no detail; never a face or a
  film.
- Shot, frames, source size and rate, target size and rate, factor.
- Factor: 720 x 1280 to 1080 x 1920 is 1.5 times, plain resize only.
- Faces and labels: any change is a rejection.
- Rate: true in-between frames only; a shot short of them is re-made at
  the rate or refused (5ai). Never across a cut.
- Order: resize, then inserts, graphics and grain at the output rate.
- Accept: round trip similarity above 0.95; no new luminance jump
  above 2 per cent; face and label read by the blind viewers
  (`viewer-frames`).

## Repair brief (generated faults)

Name the fault first, with frames ([repair playbook](
repair-generated-faults.md)). Then:

- Flicker, boil, banding: bench; state the measure and target (flicker
  under 2 per cent, dither 0.5 to 1 per cent).
- Warped limb or object: not a filter job; cut, mask a good frame, or a
  new take (your edit pass and the Generation Specialist decide).
- **Hero face or any real person's face that is wrong: a new take, or
  the client's own footage; never a face-repair pass.** Keep the same
  person, age and skin texture, no beautifying, consent on file (people
  consent in media, in the
  [compliance](../../compliance/SKILL.md) pack), Arabic and UAE
  features, covering and dress exactly as shot; the blind viewers
  (`viewer-frames`) answer "is this the same person" against the
  reference frame.
- Wrong label or text on a product: the supplied artwork is laid and
  tracked; the model's letters never stay.

Hours [judgment]: flicker or banding 20 minutes; tracked still patch 1
to 2 hours.

## Worked example (Daleel Home Care)

Shot S5, a generated van, 720 x 1280 at 30 fps, destination 1080 x 1920.
Ask whether the generation can re-run at 1080p. If not, a plain resize
(factor 1.5); frames 10 to 70 (the door sticker and a technician's
face) are compared with the source, the sticker reads as the supplied
artwork and an automated check confirms the face is unchanged. A face
that moves: reject and ask the Generation Specialist for a new take.

## Failure modes

- Treating a high score as proof that a face is the same.
- Paying outside the signed estimate "because the test was small".
- Using a generation upscaler or face-repair model at all.
