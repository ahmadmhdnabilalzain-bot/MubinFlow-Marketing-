# Requests for video from text

Verified: 2026-12-06

Use text to video only when no picture of the scene exists and none
should (mood plates, abstract motion, establishing atmosphere,
b-roll with no product). A product, a dish, a place or a person the
client owns starts from a picture instead (video-from-image.md).

## The anatomy, by model guide

Write in the order the chosen model's own guide uses.

- Kling: subject (with description) + subject movement + scene,
  then optionally camera language, lighting, atmosphere [S26].
  Subject description is a few short sentences of fixed visible
  facts. Movement should be simple enough for the clip's length.
  Scene is short and fits the clip.
- Seedance 2.0: precise subject, action details, scene and
  environment, lighting and colour tone, camera movement, visual
  style, image quality, then constraints [S23]. Define the subject
  by two or three stable visible features, and use the same label
  every time it is mentioned [S23].
- Veo: split the idea into subject, background, action and the
  modifiers around them; give each prompt one specific moment, since
  chaining several events in a short clip often confuses the result
  [S24][S25].

One order for your own sheet, then reorder to the guide: subject,
action, setting, camera, light, style, length, exclusions.

## Rules that apply to every family

1. One moment per short clip. A 5-second clip carries one action.
2. One camera move per shot. The Seedance guide says to specify a
   single type of camera movement, not push, pull and pan together
   [S23].
3. Slow, small, continuous movement. Prefer "slowly raises a hand"
   to "jumps". Large bursts of action are where models fail [S23].
4. Name camera terms plainly: close-up, medium shot, wide shot, slow
   push-in, lateral track, fixed shot [S23]. Veo's own guide warns
   that some advanced angles are not officially supported [S24].
5. Show feeling as a visible detail, not an adjective: the Seedance
   guide turns "nervous" into frequent glances at a watch, tapping
   fingers and quick breathing [S23].
6. Do not state exact timings inside a prompt. The Seedance guide
   says precise timing such as "0 to 3 seconds" is unstable and may
   cause abnormal results [S23]. Set the length in the field.
7. Set length and aspect ratio in the parameters, not the prose.
8. Say what is absent, as a noun list (Veo's guidance), and use the
   constraint phrases the Seedance guide gives: no subtitles, no
   logo, no watermark [S23][S24].
9. Audio is a separate decision. Describe sound in its own sentences
   if the model makes it [S24], or switch it off and plan sound
   separately (sound-and-music.md).
10. Speech inside a clip: Google advises a colon after the speaker's
    action and no quotation marks, so the model does not render the
    words as text [S25]. Do not use generated in-clip speech for
    anything the client must say word for word: use generated voice
    (voice.md) and lay it on afterwards. [judgment]

## Parameters that matter (Higgsfield)

- Seedance 2.0 text to video: `prompt` required; `duration` 4 to 15
  (default 5); `resolution` 480p, 720p, 1080p or 4k (default 720p);
  `aspect_ratio` 16:9, 4:3, 1:1, 3:4, 9:16 or 21:9 (default 16:9);
  `generate_audio` default true [S16].
- Kling 3.0 Pro text to video: `duration` 3 to 15 (default 5);
  aspect 16:9, 9:16 or 1:1; `sound` on or off, default on; the
  prompt may run to 2,500 characters and longer is truncated;
  `cfg_scale` 0 to 1, default 0.5 [S18].
- Kling multi-shot: `multi_shots` true with 1 to 6 shots, each up to
  512 characters and 1 to 15 seconds; the shot lengths are summed
  and billed, overriding the top-level duration [S18].

## Shot lengths

- Ask for the shortest length that serves the destination: a hook
  shot of 3 to 5 seconds, a b-roll cutaway of 2 to 4 seconds
  trimmed from a 4 or 5 second clip. [judgment]
- Seedance cannot go below 4 seconds and Kling 3.0 below 3
  [S16][S18]; if the editor needs 2 seconds, generate the minimum
  and trim in editing.
- Do not generate 10 seconds to cut 3. The cost is the length
  asked, and coherence falls with length. [judgment]
- A story longer than one clip is several components, each with its
  own two attempts and its own still (video-from-image.md).

## Worked request (fictional client: Daleel Home Care)

Brief: a 4-second background loop of drifting sunlight through a
window onto a plain tiled floor, vertical, for a story with
renderer text on top. Assets held: none; no product shown.

- Model and mode: Seedance 2.0 text to video; duration 4;
  resolution 720p; aspect 9:16; `generate_audio` false [S16].
- Request text: "Slow fixed shot of a bright empty living room
  floor with pale tiles. Warm morning sunlight enters from a window
  on the left and the patch of light drifts slowly to the right
  across the tiles. Soft shadows, clean, calm, natural colour.
  Fixed camera, no movement. Keep the upper half of the frame plain.
  Subtitle-free, no logo, no watermark, no people, no furniture,
  no text."
- Why this lands: one slow action, fixed camera, plain top half for
  the renderer's words, exclusions as nouns, audio off.
- Judge: shot boundaries (expect none), frame samples for flicker
  and new objects, technical data for length and ratio.

## Failure modes

- Writing a story in one prompt: split it into components.
- Using adjectives for emotion or quality in place of visible
  details.
- Asking for a brand colour or a label in text-to-video.
