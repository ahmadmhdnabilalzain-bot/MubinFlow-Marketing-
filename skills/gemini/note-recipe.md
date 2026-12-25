# The video note: what to ask Gemini Flash for

Verified: 2026-12-20. The platform facts are in `watch-and-hear.md`; the
rest is method, marked `[judgment]`.

The note is a written description of a finished film that a Claude seat
reads in its place (`LEDGER.md` 4or). Claude never receives frames cut
from the film (4ox).

## What the note holds

1. A fixed set of sections, every one filled: the opening, a timeline,
   the people and objects seen, camera and motion, on-screen text, sound
   and speech, the ending [judgment]. A note also names each
   archetype by time range and fills the matching sheet, motion or
   video (4oy, 4oz; `org/video-sheet.json`); the code refuses one
   without it.
2. A timeline with no gap over 2 seconds (`LEDGER.md` 4os).
3. At least 300 words, plus 150 for every 10 seconds after the first 20
   (4os). A note that falls short is redone, not used.
4. Plain words for what is seen and heard, never a verdict: the note says
   "a hand turns the cup left, 0:07 to 0:09", not "the shot is good".

## How to ask

- The call is `tools/motion-notes.mjs`; its model is
  `gemini-3.8-flash` (`tools/lib/motion-gemini.mjs`, 4or).
- One call per film, the sections numbered, the minimum length stated in
  the request [judgment].
- Ask for times with every statement, so the reader can check a claim
  against the figures the code measures ([figures](figures-in-code.md)).
- Ask for on-screen text to be listed with its time, never translated or
  corrected; a cropped still of each Arabic caption goes to Claude to
  read ([boundaries](boundaries.md)).
- Allow "not visible" and "not audible" explicitly; the model fills
  silence otherwise [judgment].

## Choosing

- A short film: one call, the standard sections.
- A film over 5 minutes: read `long-media.md` first and split by chapter.
- A note under the minimum: redo it once with the missing sections named;
  a second miss is reported, not worked around.

## What goes wrong

- A note that praises or criticises: it is out of role; discard that
  sentence and keep the description.
- Times that drift from the figures: flag the difference and trust the
  code's figures.
