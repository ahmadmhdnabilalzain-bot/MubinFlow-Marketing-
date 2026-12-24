# Playbook: captured motion and crowds

Read: 2026-12-13; method from the character files, not yet run end
to end; its steps were spot-tested with the bpy 5.3.1 module [S755].

Read in full 2026-12-14: arithmetic re-done (600 frames at 45 s is 27,000 s,
7.5 h, USD 8.18, USD 9.81 with 20 per cent, AED 37) and the three-layer
overlay line re-run on FFmpeg 6.1.1; no capture was run (MediaPipe and the
retarget tools are third-party code, read not executed).

Read for: a human-scale scene (a pop-up, a queue, a market) with a
few hero people and many extras, using motion from a video the client
sends. Files used: [mocap](character-mocap-retarget.md),
[crowds](character-hair-cloth-crowds.md),
[modelling](character-modelling-retopo.md).

## Choosing

- Fits: a scene with several hero people and many extras.
- Does not fit: a single mascot (use the mascot playbook), or a scene with no
  people.

Say in the job note why this playbook fits the brief and why the others
do not (LEDGER 4gx).

## Trigger

A scene description, a count of people, the camera plan, and the
client's video of a performer who consents in writing to this use. Refuse any
real
person's likeness on the characters, and a film of a performer who
has not agreed.

## Steps

1. **Plan the tiers.** Foreground (1 to 10), mid (10 to 200), far
   (rest), as in [character-hair-cloth-crowds.md](
   character-hair-cloth-crowds.md).
2. **Source characters.** Invented figures from the MPFB base
   or the studio's own, with no free-library asset; vary by clothes and hair.
3. **Capture.** Check the client's video against the needs in
   [character-mocap-retarget.md](character-mocap-retarget.md); run
   MediaPipe pose [S733]; clean, foot lock, loop.
4. **Retarget and bake** to the rig; save actions in the NLA [S727].
5. **Populate.** Linked duplicates with offset strips; material
   variants; far crowd as baked mesh cache or planes.
6. **Light and camera.** One key; atmosphere; depth of field to hide
   the far crowd.
7. **Render layers:** hero, mid, far as separate EXR sequences with
   depth.
8. **FFmpeg finish.** Proof: mid and hero carry alpha (ProRes 4444):
   `ffmpeg -i far.mp4 -i mid.mov -i hero.mov -filter_complex
   "[0][1]overlay[a];[a][2]overlay" -pix_fmt yuv420p proof.mp4` (run
   2026-12-24 on three test layers, ffmpeg 6.1.1: exit 0, and all three
   layers showed in the first frame); final
   comp from EXR as in
   [three-d-compositor-handoffs.md](../../three-d-compositor-handoffs.md);
   encode as in
   [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Decision points

- Capture or cycles: cycles for extras, capture for hero gesture.
- Cloth sim on garments: only for the foreground, baked.
- Crowd density: enough to read as busy at phone size, no more.

## Quality gate

Nobody walks in step; feet do not slide at 100 per cent; hero hands
polished; cache folders beside the file; far crowd checked at the
delivery size; consent on file; tool licences listed.

## Worked example: Rimal Roastery

An invented 20-second film for Rimal Roastery (fixture client): the
December gifting pop-up, 60 shoppers, eight of them hero figures
taking bags from a gift wall, the rest as walking extras. It is for office
managers who order staff gifts late: Rimal packs named bags while the buyer
waits, and the film must bring them to the pop-up instead of ordering vouchers,
so the hero figures leave with named bags. The client
sends a video of a consenting staff member for the walk and the "pick up
a bag" gesture.
- 1920 x 1080, 30 fps, 600 frames, Cycles at an example 45 seconds a
  frame: 27,000 s, 7.5 hours, USD 8.18 on an L40S, plus 20 per cent
  USD 9.81, about AED 37 after rounding up. Time three frames, the
  heaviest with all hair and cloth visible, before trusting this.
- Gifting dates and offers come only from Rimal's confirmed plan.

## Failure modes

- Crowd in step; feet sliding; cloth cache missing on the render
  machine [S717]; one tool with a non-commercial licence slipped in
  [S744].
