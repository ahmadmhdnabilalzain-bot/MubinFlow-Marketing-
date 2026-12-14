# Prompting film

Verified: 2026-12-14

Read this to write or repair a film prompt. The pages give no prompt
guide; everything here is practice from video models in general,
marked [judgment], plus field limits from the schemas.

## Hard limits from the schemas

- Seedance 2.5 prompt: at least one character, no stated maximum;
  prompt optional on image-to-video and reference-to-video, required
  on text, edit and extend [S14][S15][S16][S17][S18].
- Genjutsu prompt up to 10,000 characters [S28]; Ads Studio brief up
  to 8,000 [S29]; Marketing Studio 5,000 [S33].
- Negative prompts exist only where the page shows the field: PixVerse
  V6 (up to 2,048 characters) and Wan 2.7 [S45][S47]. Seedance 2.5,
  Kling 3.0, LTX, MiniMax H3, Wan 3.0 reference and HappyHorse 1.1
  show none [S14][S36][S42][S43][S40][S41]: say what you want
  instead of what you do not.
- Prompt ceilings: Kling 3.0 2,500 characters and Turbo 3,072
  (longer is truncated), LTX 5,000, PixVerse 5,000, MiniMax H3 uses the
  first 7,000, Kling shot prompts 512 each [S36][S38][S42][S45][S43].

## Shape of a good prompt [judgment]

Order: subject and action, setting, camera, light, mood, sound.
1. Subject: one main subject, concrete nouns, count stated ("one tin
   of coffee", not "some coffee").
2. Action: one verb per shot, with a start and an end state ("the lid
   lifts and steam rises").
3. Camera: one move ("slow dolly in", "static", "orbit left 90
   degrees"), lens words ("85 mm", "macro").
4. Light: source and quality ("low window light, warm, long soft
   shadows").
5. Setting and props: only what is visible.
6. Sound (when `generate_audio` is on): name it ("quiet cafe room
   tone, a spoon on porcelain"); silence if none is wanted: set audio
   false rather than asking.
7. Length of prompt: 40 to 120 words; past that, later clauses lose.

## Timing language

Use time stamps for multi-beat shots: "0 to 3 s: ...; 3 to 6 s: ...".
Keep beats to one per 2 to 3 seconds; four beats in 5 s turn to mush
[judgment].

## Edit and extend prompts

- Edit: write the whole intended result, then "keep the camera move,
  the framing and everything not mentioned unchanged". Change one
  thing per pass.
- Extend: describe what happens next, continue the same light and
  camera; state "continue from the last frame".
- Seedance 2.5 edit follows the source framing and takes no duration
  [S17].

## Words do not set the output (read 2026-12-11)

Ratio, length, resolution, HDR and "4K" written in a prompt change
nothing on Kling 4.0: set the field. A set `duration` or ratio beats
the prompt. Only with `adaptive` does a ratio named in the prompt win.

## References in prompts

Name the role of each reference in words ("the tin from the first
picture, the kitchen from the second").
On Kling 4.0 give every input an `id` and call it `@id` in the prompt
with its job ("keep the room of @image_1", "pace of @video_1, not its
background"); an unexplained input is guessed at. Keyframes: first
frame first, last frame last in the list, order stated in the plan.
For a held render (room, finish, light): "keep the framing, furniture
and light of the first frame unchanged", and one `@id` per render.
Cinema Studio uses explicit
one-based tokens that must match media type [S27].

## Product shots, specifically

- "Hero shot of <product>, label facing camera, centred" and nothing
  that moves the label.
- Rotations: 90 degrees max per 5 s; a full turn in 5 s smears labels.
- Liquids: pour from a stated height into a stated vessel.
- Hands: avoid close hands holding small items; use a stand or
  surface.

## Text in the frame

Never ask a film model for readable text, a logo or Arabic script as
the final: it garbles letters mid-motion. Leave negative space and add
text in the template stage (uae-use.md).

## Diagnosing a bad result

1. Wrong subject: nouns too vague; add a count and an adjective.
2. Wrong camera: move named twice or not at all.
3. Warped product: reference weak or the move too big; shorten the
   move.
4. Flat look: no light source named.
5. Jitter at the cut: asked for two shots in 4 s.
6. Weird audio: set audio false or re-describe sound.
Change one thing per re-run, and log which.

## Choosing

- A short prompt or a long one: short and concrete where the model has
  a low ceiling (Kling 3.0 at 2,500 characters, shot prompts 512 each);
  longer only on LTX, PixVerse or MiniMax H3, whose ceilings are
  5,000 to 7,000, and even there one paragraph beats a list.
- Say what you want or what you do not: where no negative field exists
  (Seedance 2.5, Kling 3.0, LTX, MiniMax H3, Wan 3.0 reference,
  HappyHorse 1.1) state the wanted thing; a negative field only on
  PixVerse V6 and Wan 2.7.
- Words or references to hold a product: a reference picture of the
  real product plus one sentence, not a paragraph of adjectives;
  add the label in the edit.
- One shot or several in one prompt: one per generation for client
  work; multi-shot only where the model's own page offers it
  (see [Kling](kling.md)) and the cut points are checked.
- Not suited: prompting for exact text, counts or timings; words do not
  set the output (section above), so test and cut around it.
