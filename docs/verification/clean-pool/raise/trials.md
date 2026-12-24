# Trials for the raise (5cs: nothing goes in untried)

Run: `node docs/verification/clean-pool/raise/run.cjs` (Chromium,
24 December 2026). Test values only; no brand is shown.

## 1. The composed first screen (`frame.html`)

One subject, two type sizes, one edge, a 12-column grid.

| width | big px | small px | ratio | subject share | straddle |
|---|---|---|---|---|---|
| 320 | 48 | 16 | 3 | 0.77 | no |
| 390 | 48 | 16.2 | 3 | 0.80 | no |
| 768 | 66 | 17.1 | 3.9 | 0.56 | no |
| 1440 | 124 | 18 | 6.9 | 0.57 | no |
| 1920 | 144 | 18 | 8 | 0.57 | no |

No sideways scroll at any width. First try failed: at 11.5vw the
headline ran half across the picture edge at 1440 (dark words on a
dark picture). Mended by keeping the headline inside its own
columns; `straddle` now measures it. The lesson goes in the page:
words sit wholly off the picture or wholly on it, never across.

## 2. Alive at rest (`rest.html`)

- Light pass over a still: 6 s loop, soft-light, no pointer events.
- Slow drift: scale 1 to 1.03 over 24 s, alternating.
- Opposite half wipes: clip-path, 1.3 s, ends at `inset(0px)`.
- Headline opacity 1 throughout; words never wait for the motion.
- Reduced motion: clip `none`, pass hidden, drift off, words shown.

## 3. The undefined colour in the build page

A button with `color:var(--paper)` where `--paper` is not set
computes to the page ink (rgb 19 35 43): ink on ink. With the
ground token it computes to rgb 233 238 240. A fault, to be mended.

## 4. One grade over unlike pictures (ffmpeg)

`eq=saturation=0.55:contrast=1.06`, a small `colorbalance`, and
`curves=all='0/0.04 1/0.96'` on four unlike crops (stand-ins cut
from case sheets, not phone photos; not committed).

| | spread a* | spread b* | spread L |
|---|---|---|---|
| before | 23.4 | 19.2 | 23.2 |
| after | 12.5 | 10.2 | 21.2 |

Colour spread halves, so the set reads as one hand. Two limits
seen: the lifted black turns a true black ground grey-brown, so
grade the photos only, never the page ground; and brightness
spread does not move, so exposure is matched by hand first.
Not yet tried on real phone photos: say so where it is written.

## 5. Looking side by side

The trial frame at 1440 x 900 was set beside forge-automotive's first
screen at the same size, then both at a quarter. At a quarter both
still read as one headline and one small line, so the frame holds.
What the look found, and no score would: our default face reads as
nobody's beside the case's tall serif; our action was a small
underlined link, too weak for a trade bought in a hurry. The action
was remade as a 48 px block that shows the number as text; the face
stays a stand-in. The method earns its place: it names the mend.
