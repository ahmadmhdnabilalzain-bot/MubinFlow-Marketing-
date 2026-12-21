# Craft: shot size and lens, for plans and prompts

Verified: 2026-12-21

Read when a plan or a prompt must choose how big the subject is in the
frame and how the lens feels. Moves are in
[camera moves by model](craft-camera-moves-by-model.md); light in
[light set-ups](craft-light-setups.md); the full list of numbered
lines is in [the index](craft-camera-colour-index.md). Words the
models know: [camera words](camera-and-motion-words.md).

## The size ladder

Shot size is how much of the subject and its surroundings the frame
holds. It depends on two things: how far the camera is, and the lens
[S40213][S40218]. In a prompt, name the size; the model has no tape measure.

- Extreme wide: the place is the subject; a person is a speck.
- Wide: the whole place and the people in it; the establishing beat.
- Full: the whole body just fits; feet to head.
- Medium: waist up; the default for a person who speaks.
- Medium close-up: chest up; talking heads on a phone.
- Close-up: face, or one object filling the frame.
- Extreme close-up: one detail: an eye, a stitch, a droplet, a dial.

Rules of the lines (ids CAM-SZ):

- CAM-SZ-1. Name one size per shot, in plain words from the ladder.
  A prompt that says "wide close-up" gets neither [judgment].
- CAM-SZ-2. Plan a reel as a ladder, not a pile: wide, medium, close,
  detail, then one wide again to end. Three shots of the same size
  in a row read as a mistake [judgment].
- CAM-SZ-3. On a 9:16 phone frame the face or product wants a close
  or medium close size; a wide shot of a small subject loses it
  [judgment].
- CAM-SZ-4. A detail shot proves a claim the wide cannot: the
  texture, the seam, the label, the bubbles. Plan one per piece.
- CAM-SZ-5. The establishing wide is for place and scale (a tower, a
  beach road, a shop front). Hold it 2 to 3 seconds, no longer.

## Lens, in words a model obeys

A short focal length sees wide and stretches depth; a long one sees
narrow and flattens it [S40218]. A "normal" lens has about the field of
view of the human eye at a comfortable distance [S40218]. Models do not
carry a real lens; they match the look the words name [judgment].

- Wide (about 18 to 24 mm look): rooms, shop interiors, a villa hall;
  edges lean and stretch near the frame sides. Keep faces away from
  the edges.
- Normal (about 35 to 50 mm look): people, cafés, most everyday
  work; the least distortion and the most trust.
- Short tele (about 85 mm look): portraits, clinic faces, jewellery
  on a hand; soft background, flattering faces.
- Long tele (about 135 mm and up): compresses distance; a skyline
  seems stacked; use for far subjects or a calm product hero.
- Macro look: very near, very shallow focus; for texture only.

Rules of the lines (ids CAM-LN):

- CAM-LN-1. Pick the lens from the subject, then the size. A face is
  never wide-angle at close range: it swells at the nose [judgment].
- CAM-LN-2. Say "shallow depth of field" only when the background
  must melt; for a menu, a shop or a property say "everything in
  focus, deep depth of field" so rooms stay readable [judgment].
- CAM-LN-3. One lens look per scene. Mixing a wide and a long tele in
  one scene breaks the sense of one place [judgment].
- CAM-LN-4. Do not write a focal length as a promise. Write the look
  ("short telephoto look") and check the result [judgment].

## Prompt patterns per model

Muse Video 2.0 (4 to 30 s, 720p, no start or end frame) [S31]:

- One shot per clip. Order: subject, action, setting, size and lens
  look, light, move, end state (see [method](prompt-method.md)).
- Pattern: "Medium close-up, short telephoto look, a dentist in a
  bright Dubai clinic turns to the camera and smiles; background
  softly out of focus; locked frame."
- Size words go first in the camera part: the model reads them as the
  frame, not as a feeling [judgment].

Happy Wan (2 to 45 s, 1080p, first and last frame) [S31]:

- Each numbered shot starts with lens, height, angle, then size, then
  action ([recipe](recipe-happy-wan.md)).
- Pattern: "Shot 2. 50 mm look, eye level, medium shot: the barista
  slides the cup across the counter to the camera; hold."
- With a first frame, the size is already set by the picture: write
  only what moves, never a new size.

Nano Banana 3 (stills, keyframes, references) [S31]:

- Size and lens go in plain words in the first line: "Close-up
  portrait, short telephoto look, shallow depth of field, ...".
- Make the whole ladder as stills first (wide, medium, close, detail)
  from one description of the subject; use them as first frames or
  references so every shot starts from the right size.
- Positive wording only: "an empty street", not "no cars" [S3].

## UAE examples (fictional clients)

- Sahaab Skin Clinic: medium close-up, short telephoto, a clinician
  speaking; extreme close-up of a hand on a skincare jar; no pores
  or skin results shown as proof (claims go to the doctor).
- Rimal Roastery: wide of the roastery floor, medium of the scoop,
  extreme close-up of beans falling; deep focus on the wide so the
  machines read.
- A real estate tower walk-through: wide-angle look for rooms, with
  verticals straight; one long tele look of the skyline from the
  balcony to show the view without stretching it.

## Failures and fixes

- The subject is tiny in 9:16: the size was wide. Move up the ladder
  to medium or closer; re-plan the shot, do not crop later.
- A face looks swollen or stretched: wide lens near the face. Ask
  for a short tele look and a medium close-up.
- Every shot looks the same: all one size. Re-plan as a ladder
  (CAM-SZ-2) and make the missing sizes as stills first.
- The room looks distorted: the lens look was too wide. Ask for a
  normal look and "straight vertical lines".
- The detail shot invents a detail: no reference holds it. Give a
  picture reference of the real product, or choose another size.

## Choosing

A face to camera: medium close-up, short tele look. A product: close
or extreme close-up, tele look, then a wide for the place. A room:
wide-angle look, deep focus, a tripod-still frame. A skyline: long
tele look. Near alternative: always zoom in to be "cinematic". Right
for nothing; a close frame with no place around it tells no story.

Sources: S40213 shot sizes; S3 positive wording; S40218 focal length; S31
model fields. Guidance for craft, not a guarantee of a model's output.
