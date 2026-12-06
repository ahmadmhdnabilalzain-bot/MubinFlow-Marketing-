# Accessibility

Read when checking captions, contrast, motion, audio description or
transcripts on a video or photo set.

Verified: 2026-12-06

## What the standard asks

WCAG 2.2 is the benchmark for web content. Relevant criteria:

- **Captions, prerecorded (Level A):** captions for all prerecorded
  audio in synchronised media [S8].
- **Captions, live (Level AA):** captions for all live audio in
  synchronised media [S11].
- **Audio description, prerecorded (Level AA):** audio description for
  prerecorded video in synchronised media, unless the content is a
  media alternative for text [S9]. Where the speech already says what
  is on screen, a separate description may not be needed. [judgment]
- **Three flashes (Level A):** pages do not contain anything that
  flashes more than three times in one second, or the flash is below
  the general and red flash thresholds [S10].

The W3C's media guidance covers descriptions, captions, subtitles and
transcripts as separate things [S35]. Social platforms are not web
pages the client controls, but the same practice makes videos usable.

## Checks the agent runs

1. Captions exist, are accurate, in sync and cover meaningful
   sounds (music cue, laughter, phone ringing) where they matter.
2. Transcript supplied for videos on the client's site; sidecar
   caption file where the player allows (see [captions.md](captions.md)).
3. Speech carries the meaning: do not rely on a picture alone for a
   price, a date or a location; say it as well as show it.
4. Contrast: text over picture has a dark bar or outline; check text
   at phone size in sunlight. [judgment]
5. No flashing or strobe effects in the edit; keep fast flashes
   out of transitions. [S10]
6. Motion: avoid fast zooms, spins and shaking on text; viewers with
   vestibular conditions can be affected. [judgment]
7. Alt text for each photo: describe what matters for the message in
   one or two sentences; TikTok's creative guide suggests alt text
   under 125 characters for embedded visuals [S33]. In Arabic and
   English where both are used.
8. Reading time: text on screen stays long enough to read twice at
   a calm pace. [judgment]
9. Audio quality: clear speech, no music that masks it. For hard of
   hearing viewers, captions must stand alone.
10. Audio description track or a described version when the video
    shows information not in the audio (a recipe step, a floor plan).

## Decision rules

- Burned-in captions are a minimum for social video; provide a
  sidecar file or transcript where the client controls the host page.
- If a video has no speech, describe the key visual in text on
  screen or in the caption.
- Sign language interpretation: offer on request for events and
  public announcements; arrange through the client. [judgment]
- Text-only graphics must not be the only way to learn an offer.

## Failure modes

- Auto-captions with errors on names and Arabic: always correct.
- Captions hidden behind interface elements: move per platform zones.
- Red and green only colour coding in graphics: add labels.
- Autoplay with loud music: start quiet.
