# Spacing scale

Use when setting padding, margins and gaps, or when a layout feels
cramped, loose or uneven. Pair with [grids and widths](grids-and-widths.md).

Map: the scale from "Scale"; use by role from "Roles"; rhythm from
"Rhythm"; faults from "Traps".

Verified: 2026-12-14. Read today: Carbon tokens 2, 4, 8, 12, 16, 24, 32,
40, 48, 64, 80, 96, 160 px [S55]; GOV.UK units 0 to 9 in 5 px steps to 30,
then 40, 50, 60, small screens 15 px at units 4 and 5, tablet breakpoint
640 px [S51]; Tailwind `--spacing: 4px` [S64].

## Scale

Base unit 4 px. One list for every spacing value, in CSS px:

0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128. [judgment]

Published scales it follows: Tailwind's token is 4 px [S64]; Carbon's
spacing scale uses multiples of 2, 4 and 8 on a 2x grid [S55]; GOV.UK's
runs in 5 px steps from 5 to 60 and shrinks its upper values on phones
(for example 60 becomes 40, 50 becomes 30 below 640 px) [S51]. Use the
4 px base unless a client's own system uses 5 or 8.

For websites the web developer's master guide (G11) sets the scale:
4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px in rem, and its values apply
over this list; the extra steps here (2, 20, 40, 80) are for apps and
product screens only.

Tokens: `--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16,
`--space-5` 20, `--space-6` 24, `--space-8` 32, `--space-10` 40,
`--space-12` 48, `--space-16` 64, `--space-20` 80, `--space-24` 96,
`--space-32` 128. 2 px is for borders and focus offsets
only. The checker `scripts/check-scale.mjs` flags padding, margin and
gap values off this list.

## Roles

- Inside a control: 12 px block, 16 to 20 px inline (a 44 px button is a
  16 px line plus 14 px each side, or `min-block-size: 44px`).
- Inside a card: 16 px on phones, 24 px from 768 px up.
- Between related items (label and field): 4 to 8 px.
- Between siblings in a list: 8 to 16 px.
- Between cards in a grid: 16 px phone, 24 px tablet, 32 px desktop,
  equal to the grid gutter.
- Page margin (inline): 16 px phone, 24 px tablet, 32 px desktop.
- Between sections: 48 to 64 px phone, 80 to 128 px desktop. [judgment]
- Heading to its text: 8 to 12 px; the space above a heading is at least
  twice the space below it, so the heading binds to what it introduces.

Carbon allows jumping a step or more of the scale at a breakpoint
without changing the token values [S55]; do the same: token fixed,
chosen step varies.

## Rhythm

- Proximity first: items of one group are closer than the gap between
  groups, by a ratio of at least 1.5:1 (8 inside, 16 or 24 between).
- Vertical rhythm on a 4 px baseline: line-height values that are
  multiples of 4 at the body size (16/24, 18/28, 20/28) keep stacks even.
  [judgment]
- Use `gap` on flex and grid containers, not margins on children, so
  removing an item never leaves a stray margin. Carbon's stack does the
  same job [S55].

Built and run (390 and 1280 px, Chromium, console clean): page padding
read 16 px on 390 and 32 px at 1280 through
a `--page-pad` token and two `min-width` queries.

```css
:root { --page-pad: 16px; --gutter: 16px; }
@media (min-width: 768px)  { :root { --page-pad: 24px; --gutter: 24px; } }
@media (min-width: 1024px) { :root { --page-pad: 32px; --gutter: 32px; } }
.wrap { max-inline-size: 1200px; margin-inline: auto;
  padding-inline: var(--page-pad); }
```

## Traps

- Off-scale values (13, 18, 22 px) creep in from screenshots: round to
  the nearest step.
- Padding that doubles at nested levels (card inside panel inside
  section): the inner space stays 16 and the outer scales.
- Equal space everywhere: no grouping, so the page reads as a list.
- Fixed `height` on text containers: the user's text size or Arabic's
  taller lines will overflow. Use `min-block-size`.

## Fluid space (advanced)

Space can scale between two widths with `clamp()`, which resolves as
`max(MIN, min(VAL, MAX))` [S12501]. Run here (Node for the maths, Chromium
at 320, 390, 768, 1280 and 1920): section space 48 to 128 px
over 320 to 1280 px is `clamp(3rem, 1.33rem + 8.33vw, 8rem)`; it read
48, 53.8, 85.3, 127.9 and 128 px. A 16 to 32 px page gap is
`clamp(1rem, 0.67rem + 1.67vw, 2rem)`; it read 16.1, 17.2, 23.5, 32
and 32 px. Rules:

- Always mix a `rem` part with the `vw` part, never `vw` alone, so a
  browser text-size setting still moves the value; Utopia warns that
  clamp can change the maximum under text zoom, so test at 200 per
  cent before shipping [S12502].
- Fluid space suits section and page spacing (large, many steps).
  Small steps (4 to 16 px) stay fixed: a 1 px drift between phones
  is invisible and only makes the checker harder to read.
- Name the pair, not the step: `--space-section` is "3rem to 8rem".
  Run here: `check-scale.mjs` flagged `gap: 13px` and ignored a
  `clamp()` value, so check both ends of a clamp by hand.

## Choosing

Pick by the brief, not by habit. [judgment]

- 4 px base (the default): fits product screens, dashboards, forms
  and most sites; it gives 12, 20 and 28 px steps that an 8 px base
  cannot. Does not fit a client whose system is already on 5 px or 8
  px: map to theirs, because two scales in one file never agree.
- 8 px base only: fits a small, strict system (a landing page, a
  deck) where fewer steps stop argument. Costs: 12 px gaps vanish,
  so tight controls look blunt. Near alternative: 4 px with the odd
  steps (12, 20) banned for that job.
- 5 px (GOV.UK style) [S51]: fits a client already on it or a
  content-heavy public service page. Does not fit anything handed to a
  designer on 4 or 8 px tokens.
- Fixed steps by breakpoint: fits a page with two or three layouts
  that you test by hand. Fluid `clamp()` space: fits a long
  editorial or marketing page that runs from 320 to 1920 px and has
  five or more big gaps. Does not fit dense UI: its controls must
  keep the same size on every phone.
- Step jumps at a breakpoint (token fixed, step chosen) beat a second
  set of tokens when a client edits the stylesheet: fewer names.

## Test

Run the checker, then resize 320 to 1600 px: no gap may fall off the
list and the gap between groups must stay at 1.5 times the gap inside
one. Done when both hold at 360 and 1440 px.
