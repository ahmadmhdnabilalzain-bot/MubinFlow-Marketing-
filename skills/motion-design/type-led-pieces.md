# Type-led pieces and two languages as one system

Verified: 2026-12-14

Read when words are the hero of a motion piece: a short advert whose
message is a hook, a promise and an action. Kinetic recipes and the
Arabic rules for moving type are in [kinetic-type.md](kinetic-type.md);
the floor sizes, reading time and the stacked bilingual card are at
home in video-editing (`motion-and-titles.md`, `motion-numbers.md`,
`rhythm-by-format.md`, `arabic-titles.md`). This file adds size bands
as a share of the frame height and how to make type carry the message.

## Size bands (share of the frame height, and pixels)

On a 1080 x 1920 frame, 1 per cent is 19.2 px. The pixel band decides
on this canvas; on another canvas compute `share x height`, rounding the
lower edge up and the upper edge down, so a real size never fails by
rounding (7 per cent of 1920 is 134.4: 134 px is 6.98 per cent and
fails, 135 passes). [judgment]

- **Hook**: 7 to 10 per cent, 135 to 192 px. The first words the viewer
  reads. In the case ([vertical-composition.md](vertical-composition.md))
  a hook at 5.2 to 5.7 per cent read as a caption.
- **Hero line** (the promise or claim): 4.5 to 6.5 per cent, 87 to 125 px.
- **Supporting line**: 2.8 to 3.6 per cent, 54 to 69 px.
- **Small and legal**: not below 44 px (2.3 per cent), the floor in
  video-editing. A fixed legal line that does not fit at 44 px is not
  shrunk: see [end-cards.md](end-cards.md).
- Adjacent levels differ by at least 1.5 times in size. Three levels
  in one frame at most; the lead is the largest.

## The width limit

Size is capped by the line's width: `size <= usable width / (k x
characters)`, with `k` about 0.52 for a bold Latin sans and about 0.42
for Arabic of the same size (measure with the loaded font, never
assume). [judgment] With 950 px usable (the zone's width in the case):

- "Roasted Monday." is 15 characters: 122 px (6.4 per cent) on one
  line. Broken into "Roasted / Monday." the longest line is 8
  characters: up to 228 px; use 160 px (8.3 per cent).
- So reach the band by breaking lines: 10 characters or fewer per line
  for a hook, at most three lines.

## Type that carries the message

1. **The word that matters is the biggest and moves.** In "Roasted Monday,
   at your door Tuesday" the verbs and days carry the idea. Set the two days
   as hero words at 10 to 14 per cent of the frame height and the rest as
   support at 3 per cent.
2. **One message per beat**, one hero word or line. The beat's lead is the
   word; everything else is still.
3. **Replace, do not stack.** A hero word swaps for the next by a vertical
   mask roll: out 6 frames up, in 9 frames from below, on the standard
   curve, same box. "Monday" becomes "Tuesday" in place; the reader
   sees the idea (the day moved) without a new layout.
4. **Scale-lock**: the hero word enters at 92 per cent and settles to 100 over
   9 frames; at level 3 a 4 per cent overshoot is allowed
   ([restraint.md](restraint.md)).
5. **Type as image**: a hero word large enough to fill 60 to 90 per
   cent of the width, with the picture behind it or drawn inside its letters
   (a mask), is the composition
   ([vertical-composition.md](vertical-composition.md)).
6. **Rhythm to the music or speech**: each hero word lands on a beat (at
   120 bpm a beat is 15 frames at 30 fps); the supporting lines land
   on the half beat, 7 or 8 frames later.
7. Letters of Arabic are never animated one by one; the hero Arabic word
   enters as a whole by a mask or a rise (kinetic-type.md).

## Two languages as one system

Whether a frame may carry both languages or the piece becomes two
files, the stacked layout, the shared hold and the file-name token
are decided in video-editing `arabic-titles.md` ("Bilingual titles:
one frame or two files"); nothing is restated here. The motion system
on top of that decision:

- **One grid**: both blocks share a box, one anchor and one line-pitch
  rhythm. Arabic line height comes from the brand's guidelines
  (creative-director typography), as `arabic-titles.md` says; that
  figure is a body pitch. For Arabic display lines (hooks and hero
  lines, 87 px and up) a body pitch is far too loose: the case's 1.5
  left the lines apart. Start at 1.25 to 1.35 times the size and
  verify by overlay that the lowest descender of one line clears the
  highest mark of the next by at least 8 per cent of the size.
  [judgment] The ratio and the body pitch stay with the creative
  director.
- **Who leads**: the language of the voice or the first audience; in a
  silent piece, the piece's first language. The leader enters first;
  the second follows 6 frames later. [judgment]
- **Size ratio**: the ratio comes from the guidelines and is written on
  the title sheet; this pack states none. A code renderer carries out
  the overlay by rendering a Latin and an Arabic string at one pixel
  size in the loaded fonts, comparing the ink height of a Latin
  lowercase body letter with that of an Arabic joined body, and handing
  the measured ratio to the creative director. Never copy a percentage.
- **Direction**: the leading language sets the direction of every
  motion (enter from the right for Arabic, 40 px, standard curve).
- **Digits and marks** follow the title sheet; numbers stay left to
  right inside Arabic.
- A card that cannot hold both languages within the rule's reading
  time is cut to fewer words or becomes two files with the same cut
  and different cards; never a shorter hold.

## Worked example

Rimal Roastery, "Roasted Monday. At your door Tuesday." Silent, 15 s.
Beat 2 hero words: "MONDAY" at 12 per cent (230 px: 6 characters,
`6 x 0.52 x 230` = 718 px, fits), mask roll to "TUESDAY" (7 characters:
838 px, fits) at frame 120, 9 frames, on the half beat. Arabic
leader line above, size from the measured ratio (1.04 is an assumed
measurement in this example), enters from the right, the Latin 6 frames later.
Support "Roast date on every bag." at 3.2 per cent (61 px).

## Failure modes

- A hook that fits one line and is small because nobody broke it.
- Four sizes in a frame.
- The message in the small text and the ornament in the large.
- Arabic sized by a copied percentage instead of measured.
- Both languages stacked in a frame that cannot hold 4 lines.

## Choosing

- One huge line: fits an offer, a date or a figure. Does not fit a
  claim with proof; use two tiers.
- Two tiers (line and support): fits most pieces. Keep the support
  to a clear step below, per the size bands.
- Type as a shape (huge cropped letters): fits an editorial or event
  title in Latin. Does not fit Arabic, whose joining and dots make
  cropping unreadable.
- Type over picture against type on a plain ground: over picture needs
  a scrim and the contrast rule; plain ground fits copy that must be
  read once and exactly (price, legal).
- Two languages: one system, one set of sizes where the Arabic is
  larger for equal optical weight, not two designs.

Traps: sizing to the English and clipping the Arabic; a line that fits
only at the longest word; type that moves while being read.
