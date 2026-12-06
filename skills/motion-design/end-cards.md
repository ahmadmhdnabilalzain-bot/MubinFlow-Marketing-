# End cards: hierarchy, one action, and the time to read

Read when designing the last card of any piece, and when mandatory
lines (an offer condition, a promise, terms) must be on it. The hold
length for a plain call to action (1 to 1.5 s), reading time per word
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
   the frame (594 to 756 px on 1080), never under the sheet's minimum.
   The case's lockup was about 40 per cent and read as a footer.
3. **The offer** or condition ("Order by Sunday, 10 pm"): hero-line band,
   4.5 to 6.5 per cent of the frame height
   ([type-led-pieces.md](type-led-pieces.md)).
4. **The promise or terms**: small, not under 44 px, below the action,
   inside the safe zone.

The card is composed from its first frame: lockup and ground are
there at card frame 0; the other elements arrive within 24 frames; the
whole card is in place by 0.8 s. A blank first frame wastes reading
time.

## Layout (1080 x 1920, zone y 269 to 1248)

Lockup top at y 300 to 640 (centre 30 per cent); offer line y 760 to
900; pill 760 x 120 px, label 56 px, y 960 to 1080; promise at 44 px, two
lines at a pitch of 1.4, y 1115 to 1238; floor and ground fill the rest
to the bottom edge ([vertical-composition.md](vertical-composition.md));
ambient motion on the ground
([holds-and-ambient-motion.md](holds-and-ambient-motion.md)).

## The reading-time arithmetic

All the lines on the card must be readable before the piece ends.

`needed = settle + longer(R_en, R_ar) + 0.5 s if bilingual`

- `settle`: the time from card start to the last element at rest (24
  frames, 0.8 s, in the layout above).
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
   4 x 0.25 s = 1.0 s in English and 1.2 s in Arabic. The case: W_en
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
- A person who reads Arabic confirms the Arabic lines (`person to confirm`).

## Failure modes

- A card that fits the copy only at 40 px.
- Elements arriving in the last second so the reading time starts late.
- Two calls to action.
- A lockup the size of a footer.
- A card that is half the picture empty.
