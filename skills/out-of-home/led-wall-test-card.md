# LED wall test card

Verified: 2026-12-10

Read when a creative is booked on a direct-view LED wall (mall, road,
tower, spectacular) and nobody has seen it on the wall. No public test
card standard for UAE LED owners was found; this is a method built on
the pixel-matching rule in [formats and networks](formats-and-networks.md)
and on the owner's sheet [judgment]. Ask the owner whether it has its
own card and use that instead.

## Build the card (one still plus a 10-second loop)

Make at the screen's exact pixel size from the owner's sheet; never a
scaled 16:9 (see formats).

1. Border: a one-pixel line at the edge, in white. It shows cropping
   or an offset.
2. Corner markers: a numbered box in each corner, 5 per cent of the
   short side, so the viewer can say which corner is cut.
3. Centre cross and a circle of 40 per cent of the short side: shows
   stretch (an ellipse) and the centre.
4. Safe-area frame at 90 per cent of width and height (or the
   owner's figure); put the brand line and the legal line inside it.
5. Grey ramp: 11 steps from black to white, with numbered values;
   plus near-black steps at 2, 4, 6 per cent. Done when the wall
   shows each step as separate; steps that merge show crushed
   blacks.
6. Colour bars and the brand's primary and accent colours as large
   blocks, including the exact red and the dark green or navy
   the brand uses; LEDs shift saturated reds and blues [judgment].
7. Text ladder: the same word in Arabic and Latin at five heights
   (the table in [type and contrast](type-and-contrast.md)). The
   smallest one still legible from the sight distance sets the
   minimum size.
8. Motion strip: a bar moving across at the speed of the real
   creative, to reveal judder or tearing; and a still frame held
   for the owner's minimum dwell [judgment].
9. A white full-frame flash for one second at the end of the
   loop for the technician to check brightness; omit if the owner
   objects (flashing rules: see [loops and motion](loops-and-motion.md)).

## Run it

The client's supplier runs this; we give it as advice and book nothing.

1. Ask the owner for a technical test slot (off-peak, often the
   small hours) and a technician on site; name who photographs
   the screen.
2. Photograph from the real viewing position and from 1.5 times the
   distance, in the daylight the spot will meet and at night.
   Done when each corner, step, colour and text size is written
   up with pass or fail.
3. Fix: brighten dark detail, thicken thin Arabic strokes, move the
   logo inside the safe area, replace the failing colour pair.
   Re-test the changed version only.
4. File the photos and the owner's reply beside the proof-of-play
   plan in the buying pack.

## Failure modes

- Judging brightness on a laptop: the wall at noon is a different
  device.
- Thin Arabic strokes disappearing at pitch: use the text ladder
  before approving.
- Testing the file, not the playout: a wall's player may rescale
  or recompress; test through the owner's system.

The media owner's operator plays the card on site and returns
photos; the agent writes the card spec, and the image readers
(`packages/image-score`) and the reader panel read the photos back
and write the report.

## Choosing

Craft practice [judgment]; confirm with the media owner.

- A landmark or custom screen: run the full test card on site; pixel
  map first.
- A standard network face: the owner's proof of play and one photo are
  enough.
- Never skip the card on a screen with unusual shape (circular, wall).
