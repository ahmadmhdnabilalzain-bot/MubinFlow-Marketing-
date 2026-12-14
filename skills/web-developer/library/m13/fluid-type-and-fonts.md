# Fluid type scale and font-display, in code

Verified: 2026-12-14 (clamp run in Chrome here; MDN and WCAG read).

Use when: headings jump between breakpoints, a page fails zoom checks,
or a font swap shifts the layout. Subsetting, `size-adjust` and the
Arabic pairing are held in `../rich/fonts-arabic-english.md`; link,
do not repeat. Breakpoints: `../../playbooks/eight-widths.md`.

Map: scale from "The clamp formula"; loading from "font-display";
the choice from "Choosing".

## The clamp formula

- Rule: `clamp(min, preferred, max)` returns the preferred value
  limited to the two ends. Write the middle as rem plus vw
  (`1.071rem + 2.143vw`), never vw alone. [S11208]
- Why: WCAG 1.4.4 asks that text resize to 200 percent without loss;
  a size set only in vw does not grow when the user zooms text, and the
  rem part keeps the user's size in play. [S11211]
- Formula: slope = (max - min) / (maxVw - minVw); base = min - slope *
  minVw; middle = base in rem + slope * 100 in vw.
- Ran here: the sum for 24 to 48 px over 320 to 1440 gives
  `clamp(1.5rem, 1.071rem + 2.143vw, 3rem)`. A heading set with
  `clamp(1.5rem, 1.05rem + 2.25vw, 3rem)` measured 24 px at 320,
  25.2 at 375, 34.1 at 768, 39.8 at 1024, 48 at 1440 and 1920.
- Starting point: body 16 to 18 px, h1 32 to 48, h2 24 to 32, over
  320 to 1440 px. Keep the max no more than 2.5 times the min; the
  script fails above that. Exception: display headlines at
  `clamp(3.5rem, 9vw, 10rem)` ([G18](
  ../../checklists/master-guide.md)). [judgment]
- Depart: tight data tables and buttons stay fixed in rem; fluid is for
  headings and large display text. [judgment]
- Trap: `clamp()` inside `calc()` with a unitless number; units must
  match. Trap: fluid line length; cap with `max-inline-size: 65ch`.
- Trap: Arabic text at the same px as Latin looks small; set a larger
  Arabic size or a font with a taller x-height. [judgment]

## font-display

- Values: `swap` (tiny block, endless swap), `fallback` (tiny block,
  short swap), `optional` (tiny block, no swap), `block` (short block),
  `auto` (browser decides). Baseline since January 2020. [S11207]
- Rule: body text `swap` with a matched fallback (`size-adjust`) so
  the swap moves nothing; headline display face `optional` when a
  missed load is acceptable; icon fonts `block`. [judgment]
- Trap: `swap` on a wide fallback gives a layout shift on the swap;
  fix the fallback metrics, not the display value.
- Trap: preloading every weight. Preload the one or two faces that
  paint the first screen (woff2, `crossorigin`), nothing else.
- Check: the Layout Shift cause in a performance trace names the font.

## Choosing

- Marketing page, big headings: clamp, rem plus vw. Not the near one:
  breakpoint steps jump.
- App UI, dense tables: fixed rem steps. Not the near one: fluid text breaks
  alignment.
- Bilingual headline: separate Arabic and Latin clamps. Not the near one: one
  size serves neither.
- Brand display face on first screen: `optional` plus preload. Not the near
  one: `swap` shifts a hero.
- Body face from a CDN: `swap` plus metric fallback. Not the near one: `block`
  hides text.

Misfit: fluid type inside a container-query card; use `cqi` units with
the same formula, tested at card widths. [judgment]

## Quality gate

- Script passes; middle term has a rem part; max at most 2.5 times min.
- Zoomed to 200 percent at 320 px: no clipped or overlapping text.
- No font-caused layout shift in a trace; one or two preloads only.
