# Layout tokens: type scale, spacing, 12-column grid

Verified: 2026-12-14

When you need the scale, read "Type"; the spacing steps, "Spacing";
the grid, "Grid"; the cap rule, "Rule: distinct sizes".

## Technique

One fluid scale of six steps, one spacing scale, one 12-column grid
with named areas. Every size on the page comes from a token. The
scale interpolates between a 375 value and a 1440 value in one
`clamp()`, so no breakpoint changes a font size.

## Evidence (measured at 1440 / 375) [S39115]

- Display: Netlify 80/48.5 px, Pebble Life 104/64, Pitch 92/48,
  Appwrite 76/48. Tracking on display: Netlify -0.04em (-3.2px at
  80), Pebble -0.038em, Pitch -0.04em at 64, Appwrite -0.022em.
- Display line height: Netlify 1.0, Pebble 1.0, Appwrite 1.04, Pitch
  0.9 to 1.0. A serif display (MORAL) runs 1.1.
- Section headline: Pitch 48/32, Netlify 60/40, Appwrite 44/36,
  Pebble 64/40 px.
- Body: 16 to 18 px, line height 1.5 to 1.6, tracking -0.02em on
  Pitch and Pebble (+0.01em on Pebble UI).
- Headline to body ratio, 1440: display 4.75 to 6.5, section 2.75 to
  4. At 375: display 3.0 to 4.0, section 2.0 to 2.5. The ratio
  falls on phone; the headline does not shrink in proportion.
- Max content width: Pitch 1224, Appwrite 1280, Pebble 1160 inside
  1440. Netlify uses a 1400 frame with 32 px margins.
- Section padding: Pebble 120, Appwrite 80, Netlify 96 top, Pitch 80
  on phone.
- Distinct text styles on the home page, top 14 by size: 11 to 14 at
  Pitch, Netlify and Appwrite; Teenage Engineering and Stripe Press
  use 5 to 7.

## Type

```css
:root {
  --fs-display: clamp(48px, 48px + 48 * (100vw - 375px) / 1065, 96px);
  --fs-h2: clamp(34px, 34px + 26 * (100vw - 375px) / 1065, 60px);
  --fs-h3: clamp(24px, 24px + 8 * (100vw - 375px) / 1065, 32px);
  --fs-lead: clamp(18px, 18px + 4 * (100vw - 375px) / 1065, 22px);
  --fs-body: clamp(16px, 16px + 1 * (100vw - 375px) / 1065, 17px);
  --fs-mono: 12px;
}
.display { font-size: var(--fs-display); line-height: 1;
  letter-spacing: -0.04em; font-weight: 600; text-wrap: balance; }
.h2 { font-size: var(--fs-h2); line-height: 1.04;
  letter-spacing: -0.035em; }
```

Lab result: 96.0 / 60.0 / 32.0 / 22.0 / 17.0 / 12.0 px at 1440, ratios
to body 5.65, 3.53, 1.88, 1.29, 1, 0.71. At 375: 48 / 34 / 24 / 18 /
16 / 12, ratios 3.0, 2.1, 1.5. [S39210]

The formula: `min + (max - min) * (100vw - 375px) / 1065`. 1065 is
1440 minus 375. Keep the clamp ends: the page must not grow past 1440
or shrink under 375. [judgment]

## Spacing

Steps in px: 4 8 12 16 24 32 48 64 96. Section padding is one token:

```css
--section: clamp(64px, 3.2rem + 4vw, 120px); /* 66 at 375, 109 at 1440 */
--margin: clamp(20px, 3.2vw + 8px, 56px);
--gutter: clamp(12px, 1vw + 8px, 24px);
```

## Grid

```css
.wrap { width: min(100% - 2 * var(--margin), 1200px);
  margin-inline: auto; }
.grid { display: grid; gap: var(--gutter);
  grid-template-columns: repeat(4, 1fr); }
@media (min-width: 720px) {
  .grid { grid-template-columns: repeat(12, 1fr); } }
.areas { grid-template-areas: 'h h h h h h h h h h h h'
  'm m m m m m m s s s s s' 'f f f f f f f f f f f f'; }
```

Name the areas (`grid-area: m`) so a phone re-flow is a rewrite of
one `grid-template-areas`, not a list of column spans.

## Rule: distinct sizes

A page uses at most 7 distinct computed font sizes at one viewport:
display, h2, h3, lead, body, small (14), mono (12). Count them on the
rendered page:

```js
new Set([...document.querySelectorAll('body *')]
  .filter((e) => [...e.childNodes].some((n) => n.nodeType == 3
    && n.textContent.trim()))
  .map((e) => getComputedStyle(e).fontSize)).size
```

More than 7 fails review. Hero stylesheets with 15 to 19 sizes had no
scale; the fix is to delete sizes, not add tokens. [judgment]

## Failure prevented

A page of near-duplicate sizes (17, 18, 19, 20 px) that never looks
set; a headline that is right at 1440 and 30 percent too big at 375;
spacing that differs section to section.

## Phone and RTL

Phone is the 375 end of each clamp; the grid falls to 4 columns. In
Arabic redefine the display and h2 ends lower (40 to 80, 30 to 52) and
set `letter-spacing: 0`, `line-height` 1.22 for display and 1.75 for
body: Arabic letters join and tracking breaks them. [judgment]

## Sources

[S39115] measurements. [S39210] lab, `1-type.html`, `src/base.css`.
