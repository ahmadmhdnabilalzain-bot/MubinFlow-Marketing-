# Sound-off editing and test variants

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when editing a piece that must work with the sound off, or making
hook and opening variants of one cut for a test. Caption wording and
files have their home in video-production `captions.md`; test design and
statistics are in [measurement](../measurement/SKILL.md). Inputs:
transcript (1), frames (2), the title sheet and caption file, shot
boundaries (3). Numbers are starting points. [judgment]

## Editing for a phone with the sound off

A viewer may have the sound off, so the piece must carry its message
without it. Captions alone do not do that: the picture, the titles and the
order of beats must carry it. Procedure; done when every step has its
evidence.
Who "the muted viewer" is: the written watching note where a watch was
allowed, never a person and never frames read by a Claude agent (4ox).
The note names the times and the item it covers (inputs.md).
1. **List what the sound carries.** From the transcript, list every claim,
   number, name, price, offer and call to action. Done when the list is
   complete.
2. **Give each a visible carrier.** Each item on the list appears as text
   on screen, in a caption or a title, or is shown unambiguously in the
   picture. Done when the title sheet and caption file hold 100 per cent
   of the list (a string comparison: input 1 against the title sheet and
   captions). Missing items are `fail`.
3. **First value in picture.** The first 2 seconds hold the subject and a
   readable hook as text or action (frames 0, 1 and 2 s, input 2). A hook
   that exists only as speech fails the muted viewer. Timing figures for
   hooks are in `structure.md` of video-production.
4. **No beat that depends on sound alone.** A joke, a sting, an effect or
   a music mood that carries the beat has a visual equivalent (a reaction,
   a graphic, a text beat) or is cut. Judge each beat from the watching note and
   the transcript; whether the muted result reads is `viewer-or-check`.
5. **Reading time.** Every text holds for its reading time
   (rhythm-by-format.md) and never sits under the platform interface
   (platform-specs).
6. **Order of text and picture.** The caption or title for a spoken claim
   appears on the word or just before it, so a viewer who reads and a
   viewer who listens meet the claim together (motion-and-titles.md).
7. **Pace for reading.** Allow the pace of rhythm-by-format.md plus the
   reading time of the longest text; a text that cannot be read in its
   shot lengthens the shot, not shrinks the font.
8. **Mute test.** Write the piece's message as the muted viewer would
   take it: from text and the watching note alone, at the hook, each title
   change and the end. If it differs from the story sentence, return the cut
   with notes (feedback-notes.md).
9. **Element timing (mandatory).** The legal line, the price, the name and
   the call to action each stay on screen for their full reading time
   while muted. Compute each element's reading time first
   (rhythm-by-format.md), then write the sum element by element against
   the piece length, with the in and out timecodes of each. Elements share
   a frame range only if read one after another or in separate zones, each
   still with its full time. If the sum does not fit, shorten the element
   (never the claim's meaning) or lengthen the piece, and log the change.
   Never carry a mandatory element by voice alone. Done when every
   element has a measured on-screen time at or above its reading time,
   from the title sheet timings and the caption times; a missing timing is
   `not checked`, never `pass`.
Failure modes: captions only (no hook in text); numbers spoken but not
shown; effects that explain a joke; a mandatory element on screen for less
than its reading time; asking a person to watch the muted piece.

## Hook and opening variants for a test

A variant changes only the opening so a test can say which opening works.
- **What changes**: the first 3 s (never more than the first 5 s): the hook
  text, the opening shot, or the first spoken line. Change one of these per
  variant, never two.
- **What must not change**: the claim, the offer, the proof, the call to
  action, the total length (within 0.5 s), the music, the loudness and
  colour, the end card, the legal lines, and the subject. A variant that
  changes any of these tests more than the hook and cannot be read.
- **How many**: two to four variants of one cut; more cannot be read at a
  usual budget. [judgment]
- **Claims**: every variant keeps the same approved claims; a new hook line
  goes through the copywriter and compliance like any copy.
- **Build**: cut the shared body once at picture lock, then splice each
  opening on the locked body, so the body is identical. Keep the opening
  length equal where possible; if a variant's opening is longer, shorten
  the first beat of the body by the same number of frames only when the
  body can lose it (log the change).
- **Naming**: the same pattern as the final file with a variant token
  before the version, for example
  `rim_c0142_vid_9x16_ar_hkA_v3_review_2026-12-06.mp4`: `hkA`, `hkB` for
  hook variants, `opA` for an opening shot variant. One variant letter
  per file, recorded in the version log (media-management.md).
- **Delivery**: each variant exported to the same delivery sheet line as the
  control, with its own file, the same encode, loudness within 0.5 LU of
  the control (A/B level matching, not QC; QC is in
  loudness-standards.md), and one row in a variant table: variant id,
  what changed, timecodes of the change, the line of text or the shot
  id. Hand over the
  control and the variants together with that table.
- **Test**: how many viewers, what metric and how to read it are the
  measurement pack's; say which variant is the control and that only one
  thing differs.
Failure modes: variants that differ in length or loudness; a variant with a
new claim; an unnamed file nobody can trace; calling the winner without
a control.

## Choosing

- Most social pieces are watched with sound off: edit for the muted
  viewer by default, and add sound as a second layer.
- A test between hooks: change one thing in the first three seconds,
  keep everything else equal, two to four variants and one control.
- A new claim in a variant is a new piece: it goes through the
  copywriter and compliance, not through this file.
- A variant that must be longer than the control by more than half a
  second: shorten the body only where nothing is lost and log it;
  otherwise it is a different test.
- Never call a winner without a control, and never test two changes in
  one variant.
