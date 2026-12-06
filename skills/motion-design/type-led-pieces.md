# Type-led pieces and two languages as one system

Read when words are the hero of a motion piece: a short advert whose
message is a hook, a promise and an action. Kinetic recipes and the
Arabic rules for moving type are in [kinetic-type.md](kinetic-type.md);
the floor sizes, reading time and the stacked bilingual card are at
home in video-editing (`motion-and-titles.md`, `motion-numbers.md`,
`rhythm-by-format.md`, `arabic-titles.md`). This file adds size bands
as a share of the frame height and how to make type carry the message.

## Size bands (share of the frame height)

On a 1080 x 1920 frame, 1 per cent is 19.2 px. [judgment]

- **Hook**: 7 to 10 per cent (134 to 192 px). The first words the viewer
  reads. The case's hook was 5.2 to 5.7 per cent and read as a caption.
- **Hero line** (the promise or claim): 4.5 to 6.5 per cent (86 to 125 px).
- **Supporting line**: 2.8 to 3.6 per cent (54 to 69 px).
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

The bilingual rule is at home in video-editing `arabic-titles.md`
(Arabic block above the Latin block, each aligned to the edge its
direction starts from, same style and duration, at most 4 lines, the longer
reading time plus 0.5 s). The motion system on top of it:

- **One grid**: both blocks share a box, the same anchor and the same line
  pitch rhythm. Arabic needs more line height than Latin (the case used
  about 1.5 against 1.1 to 1.25 for display) [judgment].
- **Who leads**: the language of the voice or the first audience. The
  leader enters first and is larger or higher; the second follows 6
  frames later. In a silent piece, the piece's first language leads.
- **Size ratio**: one number per font pair, by measuring: render a
  Latin string and an Arabic string at the same pixel size in the loaded
  fonts, take the height of the ink of a Latin lowercase body letter ("x")
  and of an Arabic joined body, scale the Arabic size by
  `latin height / arabic height`, round to whole pixels, write the ratio on
  the title sheet. A person who reads Arabic confirms the optical match.
  This replaces the quoted ranges when they disagree.
- **Direction**: the leading language sets the direction of every
  motion (enter from the right for Arabic, 40 px, standard curve).
- **Digits and marks** follow the title sheet; numbers stay left to
  right inside Arabic.

## One file or two

Default for speech-led pieces: one file per language. For a silent piece
with both languages on screen, keep one file only when all three hold:

1. the stacked block is at most 4 lines at every card;
2. the longest card's reading time plus 0.5 s fits the shot;
3. nothing is read in one language only (a legal line must be readable
   in the audience's language).

Otherwise split into two files with the same cut and different cards.
The uae-market pack's own rule on languages and the measurement pack's
naming conventions (one language code per file name) apply; do not
invent a joint code. State the choice and the reason on the spec.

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
