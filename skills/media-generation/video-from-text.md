# Requests for video from text

Verified: 2026-12-20

No clip is made from text alone: a first picture is made and checked
first, mood plates and abstract motion included. A product, dish, place or
person the client owns starts
from a picture (video-from-image.md). Fields and defaults:
model-parameters.md. Any paid film request, this one too, waits for the
prepared list of [film-method.md](film-method.md).

## The anatomy

Write in one order for both film models (Muse Video 2.0 and Happy
Wan): precise subject, action details, scene and environment, lighting
and colour tone, camera movement, visual style, image quality, then
constraints. Define a subject by two or three stable visible features
and use one label every time. For several shots, "Shot 1, Shot 2, Shot
3" in event order; per shot: camera move, subject action, position,
sound. Subject description is a few short sentences of visible facts;
movement simple enough for the clip's length; the scene short.

One habit holds for any model: split the idea into subject,
background and action, and ask for one specific moment per short
prompt. [judgment]

Sheet order of your own: subject, action, setting, camera, light,
style, length, exclusions; then reorder to the chosen model's guide.

## Rules that apply to both film models

1. One moment per short clip. A 5-second clip carries one action.
   [judgment]
2. One camera move per shot.
3. Slow, small, continuous movement; large bursts are where models
   fail.
4. Plain camera terms: close-up, medium, wide, slow push-in, lateral
   track, fixed shot.
5. Feeling as visible detail: turn "nervous" into glances at a
   watch, tapping fingers, quick breathing.
6. Length goes in the field. On Muse Video 2 timed shots are allowed
   as guidance (Meta's guide, read 2026-12-22).
7. Exclusions: put constraint wording inside the prompt (subtitle-free,
   no logo, no watermark); name no unwanted object more than once.
   [judgment]
8. Audio is a separate decision: Muse Video 2 has no audio field, so
   say the sound in words (fal page, 2026-12-22); else set the flag
   explicitly; the usual setting is off, with voice and music made
   separately (sound-and-music.md).
9. Words the client needs said exactly use the recorded voice, in
   the shot or off screen (never-in-a-request.md).

## Parameters that matter

Fields and defaults are in model-parameters.md. Set explicitly:
duration, resolution or tier, aspect ratio, audio flag. A
sequence is shots planned one by one (video-from-image.md, sequences).

## Shot lengths

- Ask for the shortest length that serves: a hook shot of 3 to 5
  seconds; a cutaway of 2 to 4 seconds trimmed from the minimum.
  [judgment]
- Muse Video 2.0 cannot go below 4 seconds and Happy Wan below 2;
  trim in editing.
- Never generate 10 seconds to cut 3. [judgment]
- A story longer than one shot: plan it as shots first
  (video-from-image.md, sequences).

## Worked piece: a background clip (fictional client Daleel Home Care)

Brief: a 4-second vertical background for a story telling busy families
when to book a clean, with renderer text
on top; no people, no product. One piece, one step; worst case two
paid calls. Size: the vertical master (model-parameters.md, sizes),
so tier 1080p.

- Model: chosen from kept results, here Happy Wan from a first picture
  made and checked first; duration 4; resolution 1080p; aspect ratio
  9:16; audio off.
- Request: "Slow fixed shot of a bright empty living room floor with
  pale tiles. Warm morning sunlight enters from a window on the left
  and the patch of light drifts slowly to the right across the
  tiles. Soft shadows, calm, natural colour. Fixed camera. The upper
  half of the frame is plain. Keep it subtitle-free. Do not generate
  a logo. Do not generate a watermark."
- Why it lands: one slow action, fixed camera, plain upper half for
  words, constraint wording in the prompt, audio off.
- Judge: shot boundaries (none), technical data (4.0 s, 9:16, 1080p),
  the watching note for new objects and subtitles. Flicker and smoothness of
  the light: the viewer's report if sure, otherwise a measured check
  (judging.md).

## People and movement

A shot with a person or a body in motion names the visible face cues
(eyes, brow, mouth, breath, blink, gaze target) and the beats of the
action (anticipation, contact, follow-through, recovery), one emotion
and one action per shot. Read
[performance-prompts.md](../video-editing/performance-prompts.md);
the reviewer reads
[performance-failures.md](../video-editing/performance-failures.md).

## Failure modes

- A story in one prompt.
- Adjectives for feeling in place of visible details.
- A brand colour or a label asked for in text to video.

## Choosing

- No real picture of the scene exists (mood plates, abstract motion,
  atmosphere): make and check a first picture first. Anything with the
  client's product or premises goes through video-from-image.md instead.
- Which model: a hard limit decides first (Happy Wan for an end frame
  or more than 30 seconds; 720p may be resized to 1080p). Otherwise
  Muse Video 2.0 or Happy Wan per shot from kept results, else one
  small costed test of the exact movement, never delivered (5av, 5at).
- A 15-second need: shots on paper, one action each, then separate
  clips (video-from-image.md sets the count).
- Never borrow an uncallable model's field names; the one-moment habit
  is the only thing that carries over.
- The film model never invents a speaking voice: a spoken line needs
  the recorded voice as audio reference, quoted once (Meta's guide, read
  2026-12-22:
  https://dev.meta.ai/docs/skills/muse-video-2-guide).
  On other models quoted words may be drawn: read the watching note.
