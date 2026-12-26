# Playbook: hand a locked cut to another seat as an OTIO-checked file

Verified: 2026-12-14

Brief to hand-in. Use it when a locked cut goes to colour, sound or a
compositing tool, or when a change list must be applied to a cut.

## Brief

Write first: the receiving seat and the format it reads; the timeline
rate; the start timecode; the tracks that travel; the retimes, titles
and effects that cannot travel and how they will be sent instead.

## Steps

1. Build or export the cut as `.otio` (see [scripting](otio-scripting.md)).
2. Apply by reading `skills/film-editor/scripts/otio-check.mjs cut.otio`; fix
   every `error` line (gaps, overlaps, mixed rates, missing ranges).
3. Export the format the seat reads; read it back with a second tool.
4. Compare clip count, total duration and first and last source in-points
   with the `.otio` ([losses](interchange-reference.md)).
5. Render a reference with burnt-in timecode at the timeline rate
   ([FFmpeg overlays](../../../ffmpeg/overlays-and-logos.md)).
6. Send the note: the file, the format, the loss list, the reference.
Hand-in: `.otio`, the exported file, the reference render, the note.

## Quality gate

- The checker printed no `error`. Warnings are explained in the note.
- The read-back clip count and duration equal the source's, to the frame.
- The note names every loss in the interchange table that applies.
- The reference render's timecode matches the timeline at three
  spot-checked frames (first, middle, last).

## Choosing

- This route: fits a locked cut and a seat that must conform to it; does
  not fit a cut still moving (use
  [change after lock](../../playbooks/change-after-lock.md)).
- Send the reference render only: fits a client review; why not for a
  conform: nothing to conform from.
- Send the project file of the NLE: fits the same NLE on both sides;
  why not across tools: it does not open there.

## Worked example (invented)

Najma Dates, a Dubai maker of date gifts, has a 30 s Ramadan film cut
in an open editor and sent to a freelance grading artist on Resolve. The cut
has 14 clips at 24 fps; two clips came from a phone at 30 fps. The
checker printed a warning for the mixed rate. The editor exported an
EDL (picture only, so no audio loss mattered), read it back (14 events,
30 s), and noted that the two 30 fps clips were conformed to 24 fps by
the grade seat's own setting. The reference render showed timecode from
01:00:00:00; the frame at the last cut matched the EDL's last event.
Result: colour returned a clean conform on the first pass.
