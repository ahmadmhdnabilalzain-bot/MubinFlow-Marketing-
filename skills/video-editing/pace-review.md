# Pace review of a rough cut

Verified: 2026-12-21 (tool run on rendered test films; the timing

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

trials are adopted from the idea source S17818)

Read when a cut feels slow, before locking picture, and when two cuts
of one film are compared. Output: a pace note with each flagged
passage, the decision taken and the reason.

Fits: a rendered proxy of any film from six seconds up; the question
"where does nothing change for long".

Not for: judging whether a shot is good (never a score), a loop made to
be still, or a film with no picture change by design.

## The measure

Run `node tools/pace-review.mjs cut.mp4` (add `--json` for the series,
`--max-quiet 3` to fail on a quiet run over three seconds). It reads
the film ten times a second at 192 pixels on the long side, compares
each picture with the one 0.2 s earlier, and counts a pixel as changed
when any colour channel moved by more than 16 of 255, so grain stays
out. It reports the changed share of the frame and of its centre half.

Every threshold is a named constant in `tools/lib/pace-review.mjs`;
change it there, not in a note. [judgment]

- **Quiet**: under 3.5 per cent of the frame and under 8.5 per cent of
  the centre changed (`QUIET_AREA`, `QUIET_CENTRE`).
- **Quiet run**: at least 9 quiet samples in a row, 0.9 s
  (`QUIET_MIN`). One sample under 6.5 per cent between two quiet ones
  stays inside the run (`BRIDGE_AREA`).
- **Tail left out**: the last 1.2 s (`TAIL_S`), the held mark.
- **Window**: 1.4 s (`WINDOW_S`) for the weakest and strongest passages.
- **Local** is under 1 per cent changed; **wide** is 8 per cent or more.

## Steps

1. Render a proxy at the delivery frame rate. Done when the file plays
   to its last frame.
2. Run the tool with the tail you mean to hold. Done when the output
   names the film length and the tail left out.
3. Read the code measures and the watching note for each `quiet` run and
   the two `inspect` windows. Done when each has one of the three verdicts
   in the next section written beside it.
4. Compare the note and measures of the `compare` window, the strongest, with
   the
   weakest.
   Done when you can say what the strong one gives that the weak
   one does not: a consequence, a change of composition, a new read.
5. Edit, render, run again. Done when the longest quiet run is a
   deliberate rest or gone, and the note names the rest.

## Reading a flagged passage

- **Deliberate rest**: a held product state while a line is read, a
  breath before the payoff, the end card. Keep it; write why.
- **Understood already**: the viewer got it in the first second and the
  rest is waiting. Cut there, start the next event underneath the read,
  or show a second consequence of the same action.
- **Busy but empty**: a pan, noise or a pulsing ground raises the
  numbers and adds nothing. The tool cannot tell; read the watching note.

A stretch of three seconds or more with only a caret, a timer, a slow
reveal, a camera drift or a decorative loop needs another cut, another
consequence or a shorter stay. [judgment] Several seconds of one
structure with a tiny local edit earn a new composition. [S17818]

When a passage is rapid and unreadable muted, shorten the sentence or
give it one fixed place; do not slow the picture.

## Plan the busy and the quiet together

Speak the copy once and mark each new idea. Between two marks, list
the extra visible events the eye can follow without reading again. A
phrase of 1.2 to 1.8 s can carry three consequential changes under it.
[S17818]

- First arrival within 0.25 s of the mark.
- A variation 0.25 to 0.55 s after it.
- A full change of composition within 0.8 to 1.4 s.
- Then one longer payoff, and a clean rest.

A hard read gets more time. Break the pattern as soon as it can be
predicted. Vary the size of the change: a tiny ink change, an edge that
takes the whole frame, several tight choices in one place, a clean hold.
Constant small movement inside a still panel still feels slow, and a
cut can replace a second of travel when the viewer knows the place.
[S17818]

## Three clocks

A new thought, a new emphasis and a new scene are different things.
Start the next thought while the last action resolves. Trials at 60
frames a second; convert through seconds, never through frames. [S17818]

- Making room: start 5 to 12 frames (0.08 to 0.2 s) before the new
  word. Check the eye knows where it goes.
- Emphatic arrival: most of the distance in 4 to 8 frames (0.07 to
  0.13 s), settle over the next 8 to 16. Check it reads on the way in.
- Accent inside a read: resolve blur or colour in 6 to 14 frames
  (0.1 to 0.23 s). Check the next word gets a clean turn.
- Hand-over to another form: a precise cut, or 8 to 22 frames
  (0.13 to 0.37 s) around the shared edge. Check the most hidden frame
  is intended.
- Echo in the periphery: start a second motion as the first becomes
  clear. Check it guides the next glance rather than stealing this one.

## UAE: two languages in one cut

A bilingual cut carries each line twice or in alternation. Set the
reading window by the slower language of the pair, which is usually
the Arabic line when it holds more letters for the same meaning.
[judgment] Check the Arabic read muted at phone width, right to left,
and that a moving element does not cross the line while it is read
(see [motion-numbers.md](motion-numbers.md) for legibility numbers and
[arabic-titles.md](arabic-titles.md) for lettering).

## Failure modes

- The tool says quiet where a pan runs: the pan is a drift; look.
- It says busy where flicker or grain at full strength runs: lower
  the noise first, then run again.
- A low-contrast scene never passes 16 of 255: the tool undercounts;
  trust the frames and say so in the note.
- Flashing: inspect any repeated high-contrast reversals at once; the
  measure is an aid, never a target.

Check first when results are bad: that the proxy has the delivery frame
rate and the tail you meant, then the three frames at each end of the
flagged run.

Related: [rhythm-by-format.md](rhythm-by-format.md),
[export-review.md](export-review.md), [final-check.md](final-check.md).
