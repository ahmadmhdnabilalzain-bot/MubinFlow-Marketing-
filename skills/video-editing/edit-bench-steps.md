# Edit bench steps

Read when the edit runs on our own bench (`edit_try`) and a shot needs a
freeze, a named join, a cleaner voice or a keyed screen. Verified:
2026-12-21. Each step is one `op` of `edit_try`; the bench judges the
edit, and the finished cut is still the finishing engine's. Whether a
voice sounds clean or a key edge looks right is `viewer-or-check`.
Measured proof: `docs/verification/concat-gap.txt`.

## freeze

Use: stop the picture on one frame for a beat: a price, a product, a
reaction before a cut. `{ op: "freeze", clip, at, seconds }`: the clip
runs to `at` (seconds into the clip as cut), holds that frame for
`seconds` (0.2 to 10, 1.5 if not given), then runs on.
- Gives three clips: `<id>-a`, `<id>-freeze`, `<id>-b`. The held clip is
  silent; the sound stops with the picture and resumes with `-b`.
- Limits: not on a clip with a ramp, a hold or reverse (cut it first);
  `at` must sit inside the clip, 0.05 s from either end.
- Measured: 25 frames, one picture, frame-to-frame gap under 0.2 of 255.
- Pitfall: a freeze lengthens the film by `seconds`; a join set after
  it goes on `-a`, so check the length against the platform's limit.

## join

Use: set the transition into a clip by name, or take it off with
`kind: null`. `{ op: "join", clip, kind, seconds }`.
- The kinds are the studio's own: dissolve, whip-blur-push, shape-wipe,
  zoom-through, cover-reveal-slide, flash-and-leak, luma-matte-wipe,
  shape-match, checker, iris, liquid, ripple, slices. A name not in the
  list is refused and the list is returned.
- Each kind reads well in a window of frames, refused outside it: whip
  5 to 14, flash 8 to 14, cover-reveal 9 to 18, shape-wipe 9 to 24,
  zoom-through 12 to 20, luma 12 to 24, liquid 14 to 36. Seconds times
  the film's rate gives frames.
- Limits: the first clip has no clip before it. A join overlaps the two
  clips by its length.
- Use a dissolve for calm or serious work; keep the loud kinds (whip,
  flash, slices) for fast, young, short films.

## clean

Use: a voice recorded in a room with hum or hiss: air conditioning, a
fridge, a fan. `{ op: "clean", clip, strength }`, 1 (light) to 10.
- It measures the clip's pauses first and sets the reducer to that
  floor; a reducer set blind does nothing (measured: 0.3 dB). It also
  takes rumble below 80 Hz off. The measured floor comes back as
  `noiseFloorDb`.
- Measured on 40 s of speech with 50 Hz hum and hiss: the noise floor
  fell 8.2 dB and the speech stood 13 dB further above its pauses.
- Limits: steady noise only. Music or a second voice under the speech is
  not noise; use voice isolation (`audio-check`, Demucs) for that.
- Pitfall: above 8, quiet speech goes thin. Start at 4 to 6, and ask the
  viewer's report (input 14) to listen.

## key

Use: footage shot on a plain green or blue screen. `{ op: "key", clip,
key: { colour, similarity, blend, despill, behind } }`: the screen colour
is removed and the subject sits over a flat colour (`behind`).
- First it measures how much of the frame is the screen colour and
  refuses under 8 percent: a key on an ordinary background eats the
  subject. The share comes back as `screenShare`.
- Starting points: `similarity` 0.15 to 0.25, `blend` 0.05, despill on.
  Raise `similarity` until the screen is gone, lower `blend` if the edge
  looks eaten. The key runs before the clip's grade.
- Measured: a green field was 76 percent of the frame and 0 percent of
  the film after the key.
- Limits: one flat colour behind, not a picture; a second picture track
  is not built. A subject cut from a real background is still refused
  (`refuse` with need `cutout`): that needs a model.
- Pitfall: a subject wearing the screen's colour goes see-through; shoot
  with the client's clothes in mind. Edge quality is `viewer-or-check`.
