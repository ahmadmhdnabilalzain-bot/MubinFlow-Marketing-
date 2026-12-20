# Figures the code measures, and the note's share

Verified: 2026-12-20. Method, marked `[judgment]`.

Motion and timing are judged from two things together: the Gemini note
and the figures the code measures (`LEDGER.md` 4or). Gemini judges
nothing.

## The split

- The code measures: duration, frame rate, dropped frames, resolution,
  shot boundaries, loudness and peak, and the timed transcript where one
  is made [judgment].
- The note describes: what is seen and heard, in order, with times.
- The Claude seat reads both and decides; if they disagree on a time or a
  count, the code's figure stands and the note's claim is marked
  "not matched".

## Choosing

- A question about a number (how long, how many cuts, how loud): the
  figures, never the note.
- A question about content (what is in the shot, what the hand does): the
  note, then a check that its times sit inside the figures.
- A question about taste: neither; it belongs to the reviewing seat.

## What goes wrong

- Asking the note for a count of cuts or a duration: it guesses; use the
  boundaries the code found.
- Sending frames to Claude to "double check": forbidden (`LEDGER.md` 4ox).
