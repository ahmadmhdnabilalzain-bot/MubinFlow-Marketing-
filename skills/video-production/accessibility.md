# Accessibility

Read when checking captions, contrast, motion, audio description or
transcripts on a video or photo set.

Verified: 2026-12-06

## What the standard asks

WCAG 2.2 is the benchmark for web content. Relevant criteria:

- **Captions, prerecorded (Level A):** captions for all prerecorded
  audio in synchronised media [S4].
- **Captions, live (Level AA):** captions for all live audio in
  synchronised media [S7].
- **Audio description, prerecorded (Level AA):** audio description for
  prerecorded video in synchronised media, unless the content is a
  media alternative for text [S5]. Where the speech already says what
  is on screen, a separate description may not be needed. [judgment]
- **Three flashes (Level A):** pages do not contain anything that
  flashes more than three times in one second, or the flash is below
  the general and red flash thresholds [S6].

The W3C's media guidance covers descriptions, captions, subtitles and
transcripts as separate things [S26]. Social platforms are not web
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
   out of transitions. [S6]
6. Motion: avoid fast zooms, spins and shaking on text; viewers with
   vestibular conditions can be affected. [judgment]
7. Alt text for each photo: describe what matters for the message in
   one or two sentences; TikTok's creative guide suggests alt text
   under 125 characters for embedded visuals [S25]. In Arabic and
   English where both are used.
8. Reading time: text on screen stays at least 1.5 s plus 0.3 s a
   word ([rhythm](../video-editing/rhythm-by-format.md)).
9. Audio quality: clear speech, no music that masks it. For hard of
   hearing viewers, captions must stand alone.
10. Audio description track or a described version when the video
    shows information not in the audio (a recipe step, a floor plan).

## Decision rules

- Burned-in captions are a minimum for social video; provide a
  sidecar file or transcript where the client controls the host page.
- If a video has no speech, describe the key visual in text on
  screen or in the caption.
- Sign language interpretation for events and public announcements
  is the client's to arrange; we do not supply it. [judgment]
- Text-only graphics must not be the only way to learn an offer.

## Failure modes

- Auto-captions with errors on names and Arabic: always correct.
- Captions hidden behind interface elements: move per platform zones.
- Red and green only colour coding in graphics: add labels.
- Autoplay with sound: on a website sound starts only after the
  visitor's control; in a social feed, open quiet.

## Advanced: thresholds and a flash screen (read and run 2026-12-14)

WCAG 2.2, read today from the W3C text [S13930]:

- Text contrast (1.4.3, Level AA): at least 4.5:1, and 3:1 for
  large-scale text; text that is part of a logo has no requirement.
  Graphics and interface parts need 3:1 against their neighbours
  (1.4.11). Ratios run from 1:1 to 21:1 and are
  (L1 + 0.05) / (L2 + 0.05) on relative luminance.
- Flashes (2.3.1, Level A): content must not flash more than three
  times in any one second, or must stay below the general flash and red
  flash thresholds. A general flash is a pair of opposing changes in
  relative luminance of 10% or more of the maximum where the darker
  image is below 0.80; a red flash involves a saturated red.

Contrast ratios computed from that formula, on brand-like colours:

| Text on background | Ratio | Passes 4.5:1 |
|---|---|---|
| white on deep green #0B3D2E | 12.2 | yes |
| white on mid grey #808080 | 3.95 | no (large text only) |
| white on grey #767676 | 4.54 | yes, barely |
| white on red #E53935 | 4.23 | no |
| black on the same red | 4.97 | yes |
| white on gold #F2C94C | 1.59 | no |
| near-black #1A1A1A on that gold | 10.97 | yes |

- A white caption on a bright photograph fails whatever the style:
  put it on a dark bar or an outline, as the checks above say; the
  picture under the text changes from frame to frame, so a fixed
  colour pair is not enough.
- The flash screen `scripts/flash-screen.mjs` reads the average luma
  of every frame with FFmpeg, converts it to approximate relative
  luminance and counts opposing changes of 0.10 or more in any
  second. Run here: a 10 Hz black and white strobe printed `worst 5,
  FLAG`; a slow sine fade and the 10 s test film printed `worst 0,
  pass`. It averages the whole frame, so it misses a flash that
  covers only part of the picture and does not judge red flashes: a
  film it flags, or any film with fast strobing, flashing or
  saturated red, fails: remake it without the flashing and run it again.

Trap: passing a film because the screen printed pass. The screen
cannot see a small flashing area; the three-flash rule is about a
part of the screen as well as all of it.

## Choosing

- Captions on social: burned in on a dark bar or outline at 4.5:1 or
  better; not white on a bright photo.
- A brand colour pair under 4.5:1: use it for large text or
  decoration; not for body text or the price.
- A fast montage or a strobe look: run the flash screen and slow it
  down if flagged; not release on the editor's say-so.
- A film for a client's own site: sidecar captions and a transcript
  too; not burned-in text alone.
- Near alternative: a trusted photosensitive-epilepsy analysis tool
  for broadcast work; the screen here is a first filter.
