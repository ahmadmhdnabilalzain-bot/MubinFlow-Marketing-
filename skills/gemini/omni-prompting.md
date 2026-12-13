# Omni: prompting

Verified: 2026-12-10. Google's prompt guide is [S1]; recipes marked
`[judgment]` are this pack's reading of it and are untested on a live
key until the first real brief (`omni-faults.md` says how to record).

## The structure of a prompt

Write in this order, one short paragraph, plain English [judgment]:

1. Shot type and camera move ("slow push-in", "locked-off", "handheld").
2. Subject, described as costume design would: age, clothes, material,
   expression [S1].
3. Place and light: time of day, source, colour.
4. Action in time order, with times if the beat matters.
5. Sound: dialogue, music, effects, or "No dialogue" [S1].
6. What to leave out, as ordinary sentences [S1].

## Rules from the platform guide

- Default is a montage. A single scene must be requested: "in a single
  unbroken scene", "single continuous shot", "no scene cuts" [S1].
- Negatives are plain sentences: "No dialogue", "No embellishments",
  "No extra sound effects" [S1].
- Audio is generated unless told otherwise. Name the sound: "calm
  background music", "high energy techno beat", "low tinny radio in the
  background" [S1].
- Timing is natural language: "After 3 seconds, a woman enters", "Every
  2s cut to a new frame", "every half a second (12 frames at 24fps)
  change the scene" [S1].
- Timecode form: `[0-5s] ...` `[5-10s] ...` `[10-15s] ...` [S1].
- On an extension, 0 s is the start of the added part [S1].
- Text in film: say exactly what it reads; for incidental text in the
  background (a sign, a plate) also define it [S1]. Keep it to a few
  short words per film [judgment]; check every letter (`omni-faults.md`).
- Meta prompts help: ask for micro-detail, natural expression, rich
  background detail [S1].
- Duration set in `response_format` beats a length in the prompt [S1].

## Recipes by kind of piece [judgment]

Each is a starting point; change one thing at a time and record it.

### Product on a surface, 10 s, 9:16

"Continuous single shot, no cuts. Slow orbit around a matte-black bag of
coffee beans on a pale stone counter, early morning window light from the
left, soft shadow. A thin stream of roasted beans pours from the top of
frame and lands beside the bag. Sound: quiet beans clattering, low
room tone. No music. No dialogue. No text." Send the real pack shot as an
image and say "the bag in the image is the product; keep its label and
shape exactly" (label fidelity is not guaranteed: composite the real
label in post if it matters).

### Food and drink

Steam and pour shots work best close and short: 5 to 8 s, one action
(pour, cut, steam). Name the texture and temperature cues ("glossy",
"steaming"). Ask for no hands unless needed; hands are a common fault.

### Interior or property fly-through

"Smooth continuous gimbal move through the living room toward the
balcony, daylight, no people, no cuts." Send the real photo as the first
frame. A generated room is not the client's property: never present a
generated interior as a real unit.

### Creator-style talking to camera (careful)

Speech in film is supported for model-made films; Arabic is not
evaluated (`arabic-and-gulf.md`). Use only with a consenting, licensed
likeness, and prefer the product's voice route for any line a client
must approve word for word.

### Transition or reveal between two stills

Use first and last frame, 3 to 10 s, and describe the move: "match-cut
from the closed box to the opened box, same camera angle" [S1].

### Rapid-fire montage

"Make a rapid fire video that shows a different [item] every 1s, upbeat
music, include text to label the item" [S1]. Fix item list and labels
in the prompt.

## Iteration

- Change one thing per attempt. Keep a log row: prompt, parameters, id,
  seconds, cost, verdict.
- After a good base, use edit turns rather than re-rolling: "Keep
  everything else the same" (`omni-edit-extend.md`).
- Two failed attempts on a step end the step; report instead of
  spending more (attempt budget in the engine's rules).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
