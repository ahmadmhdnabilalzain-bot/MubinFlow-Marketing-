# Text presets

Twenty named per-glyph text presets, ten "in" and ten "out", for
headlines in clips and on pages. Each is a pure function of the text,
so one plan can be sampled in a test, drawn as page CSS or rendered as
a clip by motion-html.

Families: rise, drop, fade, blur, pop, spin, slide, wave, zoom, wipe.
Each is `<family>-in` and `<family>-out`; an out is its in run
backwards.

## Use

```ts
import { makePlan, textPiece, toCss, unitStyle } from
  "@payroll/marketing-text-presets";

const plan = makePlan("Dubai Marina", "rise-in", { total: 2 });
const piece = textPiece("Dubai Marina", "rise-in");  // for renderPiece
```

- Retime: `start`, `dur`, `each` (seconds between neighbours),
  `order` (`first`, `last`, `centre`, `edges`, `random`), `total` (fit
  to a length) and `speed` (a factor), or `retime(plan, ...)` on a
  finished plan.
- Arabic and other joined scripts (`isCursive` of the site runtime) are
  cut at the word, never between letters; no letter spacing is set on
  them; slide and wipe start at the right-hand end.
- Reduced motion: `reducedMotion: true` gives the end state at every
  moment; `toCss` adds a `prefers-reduced-motion` query that stops the
  animation (an "in" is left showing, an "out" gone).
- Offsets are in em; `toAnims(plan, px)` turns them into pixels.

Splitting uses the site runtime's `split-text` (read only).

## Check

`pnpm --filter @payroll/marketing-text-presets test`, then
`pnpm --filter @payroll/marketing-text-presets prove` for the live run
(forty clips, filed in `lab/cap-map/web-a/cap-text-presets/`).
