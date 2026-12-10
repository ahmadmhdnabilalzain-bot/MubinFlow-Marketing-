# G05. Burned-in captions and kinetic type on supplied footage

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

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

None viewed for this item.


## Verdict: No route yet

What would close it, or the limit: A viewed dated sample of word-timed English
and Arabic captions on a clip. No sample was viewed.

## Cost per piece (2026-12-10)

- Transcription and render: about USD 0.10 for a 60 s clip (study
  estimate, `capability-gaps.md`). Render time on our own machine.
