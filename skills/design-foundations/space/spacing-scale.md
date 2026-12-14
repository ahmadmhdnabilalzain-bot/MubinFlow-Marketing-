# Spacing scale

Use when setting padding, margins and gaps, or when a layout feels
cramped, loose or uneven. Pair with [grids and widths](grids-and-widths.md).

Map: the scale from "Scale"; use by role from "Roles"; rhythm from
"Rhythm"; faults from "Traps".

Verified: 2026-12-13

## Scale

Base unit 4 px. One list for every spacing value, in CSS px:

0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128. [judgment]

Published scales it follows: Tailwind's token is 4 px [S64]; Carbon's
spacing scale uses multiples of 2, 4 and 8 on a 2x grid [S55]; GOV.UK's
runs in 5 px steps from 5 to 60 and shrinks its upper values on phones
(for example 60 becomes 40, 50 becomes 30 below 640 px) [S51]. Use the
4 px base unless a client's own system uses 5 or 8.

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
