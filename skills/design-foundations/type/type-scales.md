# Type scales and ratios

Use when setting the sizes of a site, deck, app or document, or when a
page has too many sizes. Pair with [measure and leading](
measure-leading-tracking.md) and [hierarchy](hierarchy-and-numerals.md).

Map: the pack scale from "The scale"; roles from "Roles"; ratios from
"Ratios"; fluid sizes from "Fluid"; floors from "Floors"; faults from
"Traps".

Verified: 2026-12-14. Read that day from the system pages: Tailwind font-size
(text-xs 12 px to text-9xl 128 px, text-3xl 30, text-4xl 36) [S63],
Carbon type tokens [S56], Utopia's 1.2 at 320 px and 1.333 at 1500 px [S50].

## The scale

One list of sizes for every pack and agent, in CSS px at 100% zoom:

12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72. [judgment]

It sits between two published scales: Carbon's, which runs 12, 14,
16, 18, 20, 24, 28, 32, 36, 42, 48 and on to 92 [S56], and Tailwind's
12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72 [S63].
Name the steps, never the pixels, in code: `--step--1` 14, `--step-0` 16
or 18, `--step-1` 20, `--step-2` 24, `--step-3` 36, `--step-4` 48,
`--step-5` 60 to 72. The checker in `scripts/check-scale.mjs` flags a
font size outside the list.

## Roles

A scale is finished when every step has a role name. Tokens are named
for the role, never the pixels. [judgment] Starting values from the
list above, desktop first (phones take the fluid minimum, see "Fluid"):

- `display` 60 to 72, one per site, hero only; `h1` 48; `h2` 36; `h3`
  24 to 30; `h4` 20.
- `body-l` 18 to 20 (lead paragraph); `body` 16 to 18; `small` 14.
- `label` 14, weight 500 (form labels, nav, buttons); `caption` 12 to 14.
- `quote` 24, set apart by indent or rule, not by size alone.
- `code` and `data` 14 in a monospace or tabular face, 1 step under body.

A page uses 4 to 6 of these (see "Traps"). A role without a use in the
design is deleted, not kept for later. Arabic roles may take one step
more at `body` and `small` (see "Choosing"). On websites the web
developer's master guide sets the final size and tracking rules; read
it with this list.

## Ratios

Decision rule: pick the ratio by how much contrast the page needs.

- 1.125 (major second): data screens and dashboards. 16, 18, 20.3, 22.8.
- 1.2 (minor third): apps and long reading. 16, 19.2, 23, 27.6, 33.2.
- 1.25 (major third): the default for marketing sites. 16, 20, 25, 31.3,
  39.1, 48.8, 61.
- 1.333 (perfect fourth): editorial and campaign pages. 16, 21.3, 28.4,
  37.9, 50.5, 67.3.
- 1.5 (perfect fifth): posters and slides only. 16, 24, 36, 54, 81.

Default: 1.25 on desktop and 1.2 on phones. Round each result to the
nearest pack-scale step. Depart when the page has one heading and one
paragraph (use 1.5) or a table-heavy screen (use 1.125). [judgment]

## Fluid

Trap: a scale fixed in px is too large on a 360 px phone or too small on
a 1440 px screen. Interpolate between two scales with `clamp()` [S67],
the method Utopia describes: a 1.2 scale at 320 px and 1.333 at 1500 px,
every step in proportion between [S50].

Formula for a step with minimum a px and maximum b px between viewports
v1 and v2: slope = (b - a) / (v2 - v1); intercept = a - slope * v1;
`clamp(a/16 rem, intercept/16 rem + slope*100 vw, b/16 rem)`.

Built and run (Chromium, 360 and 1440 px wide, console clean):

```css
:root {
  --step-0: clamp(1rem, 0.9583rem + 0.1852vw, 1.125rem);   /* 16 to 18 */
  --step-1: clamp(1.25rem, 1.1667rem + 0.3704vw, 1.5rem);  /* 20 to 24 */
  --step-2: clamp(1.5rem, 1.25rem + 1.1111vw, 2.25rem);    /* 24 to 36 */
  --step-4: clamp(1.875rem, 1.25rem + 2.7778vw, 3.75rem);  /* 30 to 60 */
}
```

Computed: `--step-0` was 16 px at 360 and 17.9997 px at 1440. Keep the
minimum and maximum in `rem` so browser text-size settings still work;
never size text in `vw` alone. [judgment]

## Floors

- Body on a phone: 16 px minimum. An input below 16 px makes Safari on
  iOS zoom the page on focus [S65].
- Body for reading on the web: 15 to 25 px [S37]. Default 16 on phones,
  18 on desktop for content-heavy pages. [judgment]
- Smallest text on a web page or app: 12 px, used for legal lines and
  captions only.
- Arabic body: 16 px minimum on phones; 17 or 18 px where the face has a
  small body (x under 0.45 em, see the catalogue) [judgment].
- Text must survive 320 px wide reflow without two-direction scrolling
  [S7] and the text-spacing overrides of 1.5 line height and 0.12 em
  letter spacing [S6].

## Traps

- Scale on `html { font-size }` in px: it blocks the user's size.
  Leave `html` at 100% and use `rem`.
- More than 6 sizes on one page: the hierarchy is carried by size alone.
  Count them; target 4 to 6. [judgment]
- Headline `clamp()` that reaches 72 px on a phone: check the longest
  Arabic word fits in 320 px at the minimum.

## Choosing

- Ratio and clamp, as above: fits any site or app that runs from phone
  to desktop. Costs a fluid pair per step to test.
- Fixed list of sizes, no `clamp()`: fits a product UI with dense
  screens and a client who audits sizes by hand (dashboards, forms).
  Fluid headings drift between devices and testers cannot name a size.
  Near alternative: fluid only for steps 3 and up (headings).
- Fluid body text: do not use on dashboards. For long reading pages
  vary body only between 16 and 18 px, never more, because the
  measure and the line count move with it.
- A scale on `vw` plus `rem` against pure `rem` steps: `rem` plus `vw`
  suits headings; pure `rem` with two breakpoints suits teams that
  cannot test text zoom. Utopia warns that `clamp()` can change the
  maximum size when a user zooms text, so test at 200 per cent
  before shipping [S12502].
- Arabic and Latin on one page: set the scale for the Latin, then
  check each Arabic step against its x-height and line height
  ([pairing](arabic-latin-pairing.md)); Arabic usually takes one
  step more at body size, with leading of 1.6 to 1.8.

Run here: a 1.25 scale at 16 px base gave 16, 20, 25, 31.25, 39.06
and 48.83 px; the nearest pack-scale steps are 16, 20, 24, 30, 36 and
48, so round down at 25 (to 24) and 31.25 (to 30). Round to the step,
never to the maths.
