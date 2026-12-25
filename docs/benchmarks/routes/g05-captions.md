# G05. Burned-in captions and kinetic type on supplied footage

Note (2026-12-24): dated study. Gemini no longer checks Arabic (4mn).

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: ElevenLabs Scribe for word timing; film-editor and
  motion-design to burn captions (Blender sequencer or a code
  renderer) at 1080x1920; arabic-editor for Arabic.
- Settings: word-level timestamps, caption block inside the
  Instagram safe zone, Arabic shaped, joined and right to left.
- Inputs from the client: the footage, the script if one exists,
  brand fonts that cover Arabic.
- Steps:
  1. Scribe transcribes with word timing (Arabic dialect set).
  2. Gemini checks the Arabic transcript against the script when
     there is one; attested-usage check for any dialect line.
  3. Build caption tracks; kinetic title by template.
  4. Check words land within 100 ms of speech and none cross the
     safe zone.

## Evidence

- Scribe and alignment are in our pack
  (`skills/elevenlabs/transcription-and-alignment.md`); Blender
  strip and text handling in `skills/blender/`.
- Arabic text in 3D and titles: `skills/blender/three-d-arabic-text.md`.
- No new public sample needed: caption burning is mature.

## Own proof render (2026-12-10, BG2)

Made free with `packages/studio` on a stand-in 20 s plate made with
ffmpeg. There was no spoken voice (no free text-to-speech here and no
paid call), so a tone click marks the start of each word and stands in
for speech. Not committed.

- Piece: 1080x1920, 20 s, 30 fps. An Arabic kinetic title (0 to 2.5 s,
  `kinetic-line`, scales from 45 per cent into place), then 16 English
  words at 3.3 s on (`active-caption`, groups of three, the spoken
  word in a pill), then 11 Arabic words from 13.3 s, right to left, the
  pill covering the whole word.
- Timing, measured by us from the rendered frames (not by Gemini): the
  pill moves to each word on the frame of its click, within 1 frame
  (33 ms) on all 27 words. Title width grows from 179 to 217 px in 9
  frames, then rests.
- Gemini 3.8 Flash on the clip (about 3,900 tokens): read the Arabic
  title and every English and Arabic word correctly, Arabic joined and
  right to left, nothing cut off or outside the safe zone. Its word
  times were off by up to 0.8 s and it called the 0.3 s title move
  "static", so it samples too coarsely to judge timing or short moves.
  Timing therefore rests on our frame measurement.
- Faults found in our code and fixed:
  1. Motion blur averaged the last frame of every clip with an empty
     frame, so each hard cut had a dimmed frame. A shutter sample now
     belongs to the whole frame it rounds to (`clipLive`,
     `packages/studio/src/scene.ts`, tested).
  2. `active-caption` wants frames counted from the start of its own
     clip, while a transcript gives seconds on the film's clock; a
     first render was refused for it. New `packages/edit/src/captions.ts`
     (`captionClips`, `checkCaptions`) converts and checks, tested.

## Verdict: Route with a limit

Burned-in English and Arabic captions with timed words and a kinetic
Arabic title are proven in our code. The limit: timing was proven
against click marks, not against a real voice; Scribe's word times
and the attested-usage check on the Arabic wording are still to be run.

## Proof still needed

- Test: a 20 s clip with a real voice in English and then Gulf
  Arabic, word times from Scribe, burned in by `captionClips`.
- Models: ElevenLabs speech (Gulf voice from `g20-*.md`) and Scribe.
- Length: 20 s, about 400 characters of speech.
- Cost, dated 2026-12-10: speech USD 0.08 per 1,000 characters, about
  USD 0.03; Scribe and render about USD 0.10 (study estimate). Needs
  the owner's word (4cy).

## Cost per piece (2026-12-10)

- Transcription and render: about USD 0.10 for a 60 s clip (study
  estimate, `capability-gaps.md`). Render time on our own machine.
