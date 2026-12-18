# w-effects-lift: six effect pairs lifted (2026-12-17)

No paid model was used. Built and checked in software WebGL; the
lead judges the sheets, paid judging comes after.

Side-by-side sheets (ours left, reference right, same size, three
stills and a 6 s recording each) are made by `sheets.mjs`. They show
rival frames, so they are git-ignored under `side-by-side/` and held
by hash in `side-by-side.sha256` (pushed to the private references
repository and checked with a pull). Ours-only stills are the
`ours-*.png` files here. Weight and rate of the five changed effects:
`measures.json` (`measure.mjs`).

| pair | ours now | by-eye verdict |
|---|---|---|
| blob vs horizonx cobalt sphere | new `sculpt` (satin gold, banded) | Below: shape is cleaner than before but less sculpted than the reference's lobed ball; colour is richer, edges soft. |
| film vs unicorn hero scenes | `film` rebuilt (curved ribbons, depth blur) | Level on imagery, below on layout: the reference is a collage with type and UI; ours is a strip. |
| gallery vs horizonx spiral flux | new `helix` | Level or a little above on depth and finish; below on colour: the reference cards are saturated, ours are pastel at the back. |
| orb vs unicorn star | new `star` (portal) | Below: bigger and brighter, but the picture is columns of light with less depth than the reference's pink scene. |
| glass vs horizonx glow | new `glow` (four panes) | Below on drama: ours reads milky beside the reference's black and hard light; the pane shapes are close. |
| film vs horizonx home gallery | `film` rebuilt | Ours reads richer; the reference's white arc with fringing is the stronger layout. |

Palette: the new effects default to client zero's ink, steel, paper
and gold (`#10151c`, `#aeb7c4`, `#f4f6f8`, `#f7c948`); the card
effects keep their picture sets.
