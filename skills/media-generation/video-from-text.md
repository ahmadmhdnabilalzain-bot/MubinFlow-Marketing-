# Requests for video from text

Verified: 2026-12-14

Use text to video only when no picture of the scene exists and none
should (mood plates, abstract motion, atmosphere, b-roll with no
product). A product, dish, place or person the client owns starts
from a picture (video-from-image.md). Fields and defaults:
model-parameters.md.

## The anatomy, by model guide

Write in the order the chosen model's own guide gives. For the
models the operator can call:

- Kling: subject with description, subject movement, scene, then
  optionally camera language, lighting and atmosphere [S26][S17633]. Subject
  description is a few short sentences of visible facts; movement
  simple enough for the clip's length; the scene short.
- Seedance 2.0: precise subject, action details, scene and
  environment, lighting and colour tone, camera movement, visual
  style, image quality, then constraints [S23][S17630]. Define a subject by
  two or three stable visible features and use one label every time
  [S23]. For several shots, "Shot 1, Shot 2, Shot 3" in event order;
  per shot: camera move, subject action, position, sound [S23].

Google's Veo guide (split the idea into subject, background and
action; one specific moment per short prompt) is borrowed craft:
the operator cannot call Veo [S24][S25][S17631][S17632]. Use it for
the one-moment
habit only. [judgment]

Sheet order of your own: subject, action, setting, camera, light,
style, length, exclusions; then reorder to the chosen model's guide.

## Rules that apply to the callable families

1. One moment per short clip. A 5-second clip carries one action.
   [judgment]
2. One camera move per shot (Seedance guide) [S23].
3. Slow, small, continuous movement; large bursts are where models
   fail [S23].
4. Plain camera terms: close-up, medium, wide, slow push-in, lateral
   track, fixed shot [S23].
5. Feeling as visible detail: the Seedance guide turns "nervous" into
   glances at a watch, tapping fingers, quick breathing [S23].
6. No timings inside the prompt: the Seedance guide says precise
   timing is unstable [S23]. Length goes in the field.
7. Exclusions: Seedance takes constraint wording inside the prompt
   (subtitle-free, no logo, no watermark) [S23]. Kling 3.0 has no
   exclusion field in its schema [S18]; keep Kling requests
   positive and put no unwanted object in the text. [judgment]
8. Audio is a separate decision: set `generate_audio` or `sound`
   explicitly; the usual setting is off, with voice and music made
   separately (sound-and-music.md).
9. Speech inside a clip is not used for client words
   (never-in-a-request.md).

## Parameters that matter

Fields and defaults are in model-parameters.md. Set explicitly:
duration, resolution or tier, aspect ratio, audio flag. Kling's
multi-shot is one step (video-from-image.md, sequences).

## Shot lengths

- Ask for the shortest length that serves: a hook shot of 3 to 5
  seconds; a cutaway of 2 to 4 seconds trimmed from the minimum.
  [judgment]
- Seedance cannot go below 4 seconds and Kling 3.0 below 3
  [S16][S18][S17601][S17603]; trim in editing.
- Never generate 10 seconds to cut 3. [judgment]
- A story longer than one shot: plan it as shots first
  (video-from-image.md, sequences).

## Worked piece: a background clip (fictional client Daleel Home Care)

Brief: a 4-second vertical background for a story, with renderer text
on top; no people, no product. One piece, one step; worst case two
paid calls. Size: the vertical master (model-parameters.md, sizes),
so tier 1080p.

- Model: Seedance 2.0 text to video; `duration` 4; `resolution`
  1080p; `aspect_ratio` 9:16; `generate_audio` false [S16][S17601].
- Request: "Slow fixed shot of a bright empty living room floor with
  pale tiles. Warm morning sunlight enters from a window on the left
  and the patch of light drifts slowly to the right across the
  tiles. Soft shadows, calm, natural colour. Fixed camera. The upper
  half of the frame is plain. Keep it subtitle-free. Do not generate
  a logo. Do not generate a watermark."
- Why it lands: one slow action, fixed camera, plain upper half for
  words, Seedance's own constraint wording, audio off.
- Judge: shot boundaries (none), technical data (4.0 s, 9:16, 1080p),
  samples for new objects and subtitles. Flicker and smoothness of
  the light: the viewer's report if sure, otherwise a measured check
  (judging.md).

## Failure modes

- A story in one prompt.
- Adjectives for feeling in place of visible details.
- A brand colour or a label asked for in text to video.

## Choosing

- No picture of the scene exists and none should: mood plates,
  abstract motion, atmosphere. Anything with the client's product or
  premises goes through video-from-image.md instead.
- Which model: the one whose own guide describes the shot; Seedance for
  a single slow move with constraint wording, Kling for a multi-shot
  call from one description.
- A 15-second need: shots on paper, one action each, then one
  multi-shot call or separate clips (video-from-image.md sets the
  count).
- Never borrow a Veo or other uncallable model's field names; borrow the
  one-moment habit only.
- Never put quoted speech in a text-to-video request: the Veo guide
  advises against quotation marks because text may be rendered.
