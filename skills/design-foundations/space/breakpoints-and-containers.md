# Breakpoints and container queries

Use when choosing breakpoints, when a component must work in a sidebar,
a modal and a full page, or when a layout breaks between sizes.

Map: breakpoints from "Breakpoints"; container queries from
"Containers"; limits from "Floors"; method from "Method".

Verified: 2026-12-14. Read that day: MDN container queries, where `inline-size`
applies layout, style and inline-size containment [S16]; WCAG reflow at 320 px
[S7].

## Breakpoints

Mobile-first with `min-width`. Default set: [judgment]

- base: 0 and up, designed at 360 and checked at 320.
- 640: large phones in landscape, small tablets.
- 768: tablet portrait; 8-column grid.
- 1024: laptop; 12-column grid and a visible desktop nav.
- 1280: large laptop; wider container.
- 1536: only if the design has content to add.

Decision rule: put a breakpoint where this layout breaks, not at a
device. Resize slowly from 320 px to 1600 px and note each width where
a line wraps badly, a card is under 256 px or a gap collapses; those are
the breakpoints. Defaults are for the first pass.

Test widths: 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920. The release
check always covers 320, 390, 768, 1024, 1440, 1920 and a phone held
sideways. Check heights
256 and 700 for landscape phones and short windows [S7].

## Containers

A component that lives in different contexts responds to its own
container, not the viewport [S16]:

```css
.host { container-type: inline-size; container-name: card; }
.card { display: grid; gap: 8px; }
@container card (min-width: 28rem) {
  .card { grid-template-columns: 8rem 1fr; align-items: center; }
}
```

Built and run: with a 358 px host (390 px viewport) the card stayed on
one column; with a 1136 px host (1280 px viewport) and a 600 px host it
used two (448 px threshold); console clean. The query reads the host,
not the card.

- Use media queries for page structure (grid, nav, margins) and
  container queries for components (card, price table, media object).
- Name containers when nested, or the nearest ancestor answers.
- `container-type: inline-size` makes the element contain its inline
  size: it must have a width from outside (grid cell, `inline-size`).
  Trap: a shrink-to-fit host collapses to zero.
- Query in `rem`, so text-size changes move the break with the text.

## Floors

- 320 CSS px width must work without horizontal scroll or loss [S7].
- On phones 44 px is the minimum for anything tapped; 24 px is only the
  WCAG floor for desktop-only controls [S4][S5].
- Respect the user's pointer: fine pointer allows hover and 24 px
  controls; coarse pointer gets 44 px and no hover-only content
  [S77][S78].

```css
@media (hover: hover) and (pointer: fine) {
  .row:hover { background: #f4f5f7; }
}
@media (pointer: coarse) { .btn { min-block-size: 48px; } }
```

## Method

1. Design at 360 and 1440 first; they bound everything between.
2. List what changes: columns, nav, image ratio, type step. Do not
   change more than four things at a breakpoint. [judgment]
3. Scale type and space fluidly ([type scales](
   ../type/type-scales.md)), so breakpoints only restructure.
4. Test in Chromium at the test widths and with text enlarged 200 per
   cent. Done when no width shows clipped or overlapping text.

## Choosing

- Few breakpoints, fluid type and space: fits a brand site of under
  ten templates. Costs one afternoon to tune the `clamp()` pairs.
  Does not fit a client whose designers hand over fixed frames at
  four widths: use their widths and say so in the file.
- Device-named breakpoints (375, 768, 1440): fit a fast mock-up and a
  review against a design file. Do not fit production CSS, because
  phones, folding screens and desktop windows land between them.
  Near alternative: content breakpoints found by resizing, as above.
- Container queries: fit components reused in a sidebar, a modal and
  a full page (cards, price tables, media objects). Do not fit page
  structure: nav and margins follow the viewport. A component that
  appears in one place only needs a media query and no container.
- `min-width` (mobile-first) against `max-width`: mobile-first keeps
  the phone as the base CSS and adds layers. `max-width` fits only a
  legacy desktop stylesheet being patched, never new work.
- Orientation or `height` queries: use only for a hero that must fit
  the first screen on a short landscape phone (height under 500 px);
  otherwise leave height alone.

Traps: a breakpoint inside a component that is also in a container
query (two rules answer one question); `vh` heroes under the mobile
address bar (use `svh` or `dvh`, see [safe areas](
../phone/safe-areas-and-viewport.md)); more than four changes at one
width, which hides which change broke the page.
