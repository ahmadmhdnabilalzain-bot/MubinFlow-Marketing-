# End cards: hierarchy, one action, and the time to read

Read when designing the last card of any piece, and when mandatory
lines (an offer condition, a promise, terms) must be on it. The hold
for a plain call to action (reading time plus 1 s, never under 2 s),
and the bilingual shared hold are at home in video-editing
(`motion-and-titles.md`, `rhythm-by-format.md`, `arabic-titles.md`);
the contents of legal lines are the compliance pack's. This file adds
hierarchy and the arithmetic when the lines do not fit.

## Hierarchy

Rank the card's elements; the order is also the order of arrival.

1. **The action** (lead): one only. A link pill, a phone, a code to say.
   A second action ("also visit", "or call") splits the viewer; if the
   client wants two, make two files.
2. **The brand**: the real lockup, large. Width 55 to 70 per cent of
   the frame (594 to 756 px on a frame 1080 pixels wide), never under
   the sheet's minimum.
   The case's lockup was about 40 per cent and read as a footer.
3. **The offer** or condition ("Order by Sunday, 10 pm"): hero-line band,
   4.5 to 6.5 per cent of the frame height
   ([type-led-pieces.md](type-led-pieces.md)).
4. **The promise or terms**: small, not under 44 px, below the action,
   inside the safe zone.

**The action is in words.** A verb and its object ("Order your first
bag"), then the address; an address alone is not an action. The action
may not be missing from the card because the offer line is.

**The lower third is not decoration.** Below the zone (the bottom third
of the frame, y 1280 down) the card carries picture content that works:
the product, the hero, the floor the product stands on. Pattern, confetti
or colour alone is not enough; at least 40 per cent of that third's area is
the product or hero. Reading content stays in the zone
([vertical-composition.md](vertical-composition.md)).

**One rule for the reveal.** The ground is there at card frame 0 and the
lockup is at rest by the end of its reveal. A reveal of 12 to 15 frames
is the card's settle. If the brand sheet asks for a longer reveal
(Rimal's 1.2 s is 36 frames), either play it at the end of the previous
shot so the lockup is at rest at card frame 0, or let it be the settle:
the other elements land during it, not after, and the arithmetic below
uses 36 frames, not 24. Never both a composed first frame and a reveal.
A blank first frame wastes reading time.

## Layout (1080 x 1920, zone y 269 to 1248)

With an offer: lockup top at y 300 to 640 (centre 30 per cent); offer
line y 760 to 900; pill 760 x 120 px, label 56 px, y 960 to 1080; promise
at 44 px, two lines at a pitch of 1.4, y 1115 to 1238; floor and ground
fill the rest to the bottom edge
([vertical-composition.md](vertical-composition.md));
ambient motion on the ground
([holds-and-ambient-motion.md](holds-and-ambient-motion.md)).

Without an offer line (action, brand, terms): lockup y 300 to 660; the
action line in words at 87 to 125 px (hero-line band), y 780 to 900;
pill 760 x 120 px, y 950 to 1070, label 56 px; terms at 44 px, two
lines, y 1120 to 1238; the product or hero fills the lower third.

## How long the card may be

A short piece (20 seconds or less) gives its end card between 15 and 35
per cent of its length: 68 to 158 frames of 450 at 30 fps. The floor is
the larger of that 15 per cent and the reading arithmetic below; the
ceiling is 35 per cent. When the arithmetic floor is above the ceiling,
do not stretch the card: take the options in order (fewer words, then a
second file).

## The reading-time arithmetic

All the lines on the card must be readable before the piece ends.

`needed = settle + longer(R_en, R_ar) + 0.5 s if bilingual`

- `settle`: the time from card start to the last element at rest (24
  frames, 0.8 s, in the layout above; the reveal's length if the
  brand's reveal is longer, as set out above).
- `R_en = 0.3 + 0.25 x W_en` seconds, `R_ar = 0.3 + 0.3 x W_ar`, where
  `W` counts every word on the card in that language; a link counts as
  one word.
- The 0.5 s is the bilingual shared hold (arabic-titles.md).
- Compare with the frames available: `available = piece end - card
  start`.

Worked arithmetic, the case (15 s, card from f360 to f449, 90 frames):
offer 5 words, link 1, promise 9; Arabic 5, 1 and 8. `R_en = 0.3 +
0.25 x 15 = 4.05 s`; `R_ar = 0.3 + 0.3 x 14 = 4.5 s`; needed = 0.8 +
4.5 + 0.5 = 5.8 s = 174 frames. Available 90. Shortfall 84 frames.

## What to do when the lines do not fit

Take the first option that closes the gap, in this order. Never shrink
a line below 44 px, never speed up the animation to buy time, never
shorten a mandatory line yourself.

1. **Fewer words.** Ask the copy owner for a shorter approved form of
   each line. A promise cut from 9 to 5 words in each language removes
   4 x 0.25 s = 1.0 s in English; an Arabic cut from 8 to 5 words
   removes 0.9 s. The case: W_en
   11, W_ar 11: `R_ar = 3.6 s`; needed = 0.8 + 3.6 + 0.5 = 4.9 s =
   147 frames. Shortfall 57.
2. **A longer card**, taking the frames from the shots before it, while the
   card stays at most 35 per cent of the piece. The case: card 147
   frames (33 per cent); take 28 frames from the roast shot (90 to 62)
   and 29 from the door shot (90 to 61). If the story cannot lose them, go to 3.
3. **A second file**: a 20 or 30 second version with a card of 6 seconds or
   more, for placements that allow it; the short file keeps the offer,
   the link and the shortest approved promise.
4. **Move a mandatory line off the video** (the caption, the pinned
   comment, the description) only if the compliance pack or the regulator's
   own rule allows it for that line; the agent does not decide that.

Shortfall bands: up to 24 frames, trim the previous hold; 25 to 60, option
2; over 60 or a card above 35 per cent of the piece, option 3.

## Checks

- Arithmetic written on the spec with the word counts.
- Every element's size at or above its band and 44 px.
- One action; lockup width; minimum size.
- Frame 0 of the card composed; all elements at rest by 24 frames.
- Hold with ambient motion, text pixel-still.
- The machine Arabic check and the reader panel confirm the Arabic lines
  (`automated check`).

## Failure modes

- A card that fits the copy only at 40 px.
- Elements arriving in the last second so the reading time starts late.
- Two calls to action.
- A lockup the size of a footer.
- A card that is half the picture empty.

## Choosing

Pick by the brief; the picks are judgment. [judgment]

- One action card (line, button shape, URL or number): fits a single
  offer and a cold audience. Does not fit a piece with two audiences.
- Two-line card (offer, then proof): fits a considered purchase such as
  property or a clinic. Costs the second line's reading time; keep
  the total under the ceiling in "How long the card may be".
- Logo-only card: fits brand work with a warm audience. Does not fit
  performance briefs, where the action must be on screen.
- Number or QR on screen: fits an out-of-home or in-store loop where no
  link can be tapped. Does not fit a phone feed, where a tap target
  or a pinned link serves better.
- Animated card against a held still: hold a still when the copy is
  long; animate only the ground (see [holds](
  holds-and-ambient-motion.md)).

Traps: a button shape that is not tappable (the viewer tries); the card
placed under the platform's bottom interface band; an Arabic line that
fits only because the font fell back to a default.
