# Callouts and product feature highlights

Read when drawing the viewer's eye to part of a frame: a spotlight, a
box, an arrow, a magnifier, a numbered step, a feature label on a
product. Label timing to speech, text size and reading time are at
home in video-editing `motion-and-titles.md` and
`motion-numbers.md`; the order of what moves is in
[choreography.md](choreography.md). A callout drawn as a still graphic is the
graphic designer's `callouts-comparisons` framework: stills there,
motion here. Where a callout sits on a moving
camera shot it needs a track ([tracking-and-repair.md](tracking-and-repair.md)).

## One callout at a time

A callout is the lead of its beat. One at a time; the previous one is
gone or dimmed before the next begins.

- In: the label's in-frame is the word's start frame minus 2, as for
  any title. Dwell: the reading time of the label, never less than
  18 frames at 30 fps. Out: 6 frames. [judgment]
- The callout never covers the thing it points to. The leader line
  stops 6 to 10 px short of the edge of the target.
- Use one accent colour for every callout in a piece, taken from the
  brand palette; the accent contrasts 3 to 1 with what is behind it
  and text on it 4.5 to 1. [judgment]

## Types and numbers (30 fps, measured on a frame 1080 pixels wide)

Pixel values below sit on a frame 1080 pixels wide (a 1920 x 1080 frame
is 1.78 times that); scale each by actual width over 1080
([principles-as-numbers.md](principles-as-numbers.md)).

- **Spotlight**: a scrim of black at 40 to 60 per cent opacity over the
  rest of the frame, a clear cut-out around the target with a feather of
  8 to 16 px, 9 frames in, 9 out. Dimmed areas must not hold text that
  the viewer still needs to read.
- **Box or ring**: stroke 3 to 4 px, padding 8 to 12 px around the
  target, corner radius equal to the target's own, draws on in 9
  frames (a stroke trimmed along its path), starts at the top-left corner
  in a left-to-right piece and the top-right in Arabic.
- **Arrow**: length 80 to 160 px, enters 12 frames along its own axis,
  settles with no overshoot on a serious brand. It points; it does not
  decorate. Directional arrows follow reading direction only where
  the arrow means "next".
- **Pulse ring**: scale 100 to 160 per cent, opacity 60 to 0, 18 frames;
  at most 2 pulses. A ring that never stops is a loop: a moving
  element that starts by itself and lasts over five seconds needs a way
  to stop it where the piece is a web page, so in video keep it under
  5 seconds [S24].
- **Magnifier or zoom-in**: the region scales 1.6 to 2.5 times over 18
  to 24 frames. The source must be sharp enough: the cropped width
  times the scale may not exceed the source's pixel width (a 540-pixel
  crop at 2 times from a capture 1080 pixels wide is full resolution; at
  3 times it is soft).
- **Leader line with label**: line draws in 9 frames, label rises 6
  frames after it starts; both sit inside the platform safe zone and
  clear of captions.
- **Numbered steps**: badge 56 to 72 px, one step per beat, 6 frames
  in, held until the next begins; numerals in the destination's
  digit set.

## Product feature highlights

- The label text is the client's approved claim, word for word, with
  its units (video-editing `final-check.md`). A feature that the
  product does not have is a critical failure.
- Anchor the callout to the feature. On a locked shot, place it by
  pixel. On a moving shot, use the track; the anchor must stay within 2
  px of the feature (on a frame 1080 pixels wide; scale by width over
  1080) at the three sampled frames
  (first, middle, last of the shot). [judgment]
- Callouts belong on the supplied product shot or the client's own
  artwork. Where a feature cannot be seen, draw an inset (a magnified
  circle) rather than point at empty space.
- Labels enter in the order the narration names them and leave in the
  same order, never all at once.

## Checks

From sampled frames and the spec:

1. Count of callouts present in any frame is at most 1 (a leader line
   and its label are one).
2. The callout's box does not overlap the target's box.
3. Label and line inside the safe zone; contrast measured.
4. Dwell at least the reading time.
5. Anchor error at the sampled frames of a moving shot.
6. Whether it feels guided or fussy: `viewer-or-check`.

## Worked mini-example

Rimal Roastery, brewing gear, 9:16, 30 fps. Beat: the kettle spout
named at frame 96. Spotlight in 9 frames from 90 (scrim 50 per cent,
feather 12 px); ring draws on from 93 over 9 frames, stroke 4 px, accent
`#C8742B`; label "Gooseneck spout" rises 6 frames later and holds 36
frames; out 6 frames from 141. Next beat's lead starts at 144.

## Failure modes

- Two callouts live at once: the eye does not know where to go.
- A scrim so dark the surrounding text is unreadable when it is
  still needed.
- An arrow that crosses the target.
- A label that says "up to" or a range where the claim in the copy is
  exact.
- A callout on a handheld shot with no track: it floats off the
  feature.
- A pulse that continues across the hold of the end card.
