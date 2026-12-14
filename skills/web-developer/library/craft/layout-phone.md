# Phone: recompose each beat at 375

Verified: 2026-12-14

## Technique

Rewrite the layout for 375; do not stack the desktop one. Each beat
gets a phone composition and an audit that fails on a void, a crop or
a covered button. [judgment]

## Evidence [S39115][S39116]

- Phone heights of showcase pages grow 1.0 to 1.5 times against
  desktop (Pitch 14,001 to 17,706; Netlify 7,644 to 8,372; Appwrite
  9,908 to 13,597): they add length, not air.
- Phone display sizes: Pitch 48, Netlify 48.5, Appwrite 48, Pebble
  64. Section headlines 32 to 40.
- Phone section padding 64 to 80 px; buttons 39 to 56 px tall.
- Lab audit (`node scripts/audit-phone.mjs`), nine beats at 375: no
  horizontal overflow; document width 375; tallest vertical gap between
  content blocks 82 px (limit 270, a third of 812); smallest button 48.

## Recompositions

- Hero: screen swaps to the mobile-shaped file; callouts leave the
  screen and become cards below, pins stay on the screen edge.
- Number: numeral on top (`clamp(150px, 20vw + 70px, 380px)`), text
  under; fact rows keep a top rule.
- Sticky split: sticky off under 900 px; each step is title, crop, line.
- Bento: 2-column mosaic with named areas `'a a' 'b c' 'd d' 'e e'`.
- Rail: vertical, line at `inset-inline-start`, numbers on the line.
- Comparison: label row above two cells.
- Quote: font-size clamp 34 to 70.

```css
.bento { display: grid; grid-template-columns: 1fr 1fr;
  grid-template-areas: 'a a' 'b c' 'd d' 'e e'; }
```

## Audit rules

1. `document.documentElement.scrollWidth <= 375`.
2. Largest vertical gap between content blocks inside a beat is at most
   a third of the viewport height (270 px at 812).
3. No visual is cut: images are in `.frame`/`.crop` with intent, never
   clipped by `overflow` of a parent.
4. Buttons at least 44 px tall; no fixed or absolute element over one.
5. Wordmarks sized by width (`calc((100vw - 2 * margin) / 5.3)`) so
   they fit whole.

## Failure prevented

A third to half of the screen empty above the fold; a visual cropped
by a fixed aspect box; a banner covering the call to action.

## RTL

Run the audit with `?lang=ar`; line lengths change, gaps must not.
Mirror the rail and the sticky side with logical properties.

## Sources

[S39115], [S39116] `6-phone.html`, `scripts/audit-phone.mjs`. Never put
URL or user input into HTML strings; use DOM APIs or `textContent`.
