# Modern CSS: layers, containers, subgrid, :has, nesting, anchors

Verified: 2026-12-13 (MDN pages read; features run in Chromium 158).
Re-read 2026-12-14: MDN pages and the Baseline data (web-features
3.50.0) [S20600][S20601]; support numbers below come from that read.

Use when: writing or reviewing the CSS of a build, fixing a cascade fight,
making a component work in any column, or deciding whether a new CSS feature is
safe for a client's visitors. Not for: layout widths and breakpoints (see
[responsive layout](../../frameworks/responsive-layout.md)), colour (see
[colour tokens](../../frameworks/colour-tokens-oklch.md)), motion (see the
motion catalogue and [motion design](../../frameworks/motion-design.md)).

Map: cascade layers from "Layers"; container queries from
"Container queries"; subgrid from "Subgrid"; :has from "The :has
selector"; nesting from "Nesting"; anchors from "Anchor positioning";
scoping from "Scoping and component styles"; the choice from "Choosing".

## Layers: end specificity wars

- Rule: declare the order once, first in the entry file:
  `@layer reset, tokens, base, components, utilities, overrides;`. A
  later layer beats an earlier one whatever the selector's specificity.
  [S5401]
- Support: Baseline widely available (Chrome 99, Firefox 97, Safari
  15.4; all three since March 2022). [S20600][S20601]
- Unlayered CSS beats every layer for normal declarations. So put
  third-party CSS inside a layer (`@import url(x.css) layer(vendor);`)
  and keep your own in later layers. [S5401]
- With `!important` the order reverses: the first layer wins. Never use
  it to fight; use it only inside `reset` or a utility layer. [S5401]
- Starting point: reset, tokens, base, components, utilities, then a
  last `overrides` layer reserved for a CMS or plugin clash.
- Depart when: a page loads one small stylesheet and no plugin CSS. One
  layer adds nothing there. [judgment]
- Trap: a layer is appended to by re-declaring its name, but the order
  is fixed by its first mention. A stray `@layer components` in a
  plugin file that loads first sets the order wrongly. Declare the
  order line before anything else loads. [S5401]
- Ran here: in Chromium, `#id.x` in layer `base` lost to `.x` in the
  later layer `utilities` (colour came out blue, not red).

## Container queries

- Rule: the component asks its own box, not the viewport.
  `container-type: inline-size` on the wrapper applies layout, style
  and inline-size containment to it; then `@container (min-width: 28rem)`
  styles the children. [S5400]
- Support: Baseline widely available; Chrome and Edge 105, Firefox
  110, Safari 16 (all three since February 2023). [S20601]
- Starting point: name every container (`container-name: card`) and
  query by name; use `cqi` units for type that scales with the card.
- Trap: the container cannot size itself from its children on the
  inline axis (containment). A `container-type: inline-size` element
  inside a shrink-to-fit parent collapses to zero width. Give it a
  width from the layout (grid track, `width: 100%`). [S5400]
- Trap: the query matches the nearest ancestor that is a container. An
  unnamed query inside two nested containers answers the wrong one.
- Depart when: the rule depends on the device (hover, reduced motion,
  orientation) or the viewport (page chrome). Use media queries there.
- Ran here: a 300px container flipped `.t` from 10px to 20px at
  `min-width: 250px`.

## Subgrid

- Rule: a card inside a grid takes the parent's rows or columns with
  `grid-template-rows: subgrid`, so titles, prices and buttons line up
  across cards of unequal text length. [S5403]
- Starting point: the card spans N rows of the parent
  (`grid-row: span 3`) and declares `grid-template-rows: subgrid`.
  Line numbers restart inside the subgrid, so the component is safe to
  move. [S5403]
- Trap: a subgridded dimension has no implicit tracks; content beyond
  the spanned tracks overflows or squashes. Span enough tracks. [S5403]
- Trap: gap is inherited but can be overridden; check Arabic and
  English cards share the same row alignment (logical properties).
- Baseline: available across browsers since September 2023, widely
  available (Chrome 117, Firefox 71, Safari 16). [S5403][S20601]

## The :has selector

- Rule: style a parent from its child state: `.field:has(:invalid)`,
  `.card:has(img)`, `form:has(:checked)`. It is available across
  browsers since December 2023 (Chrome 105, Firefox 121, Safari
  15.4) and is widely available. [S5402][S20601]
- Starting point: use it for state that used to need script (a label
  that reacts to a checked box, a card layout that changes when it has
  no image).
- Trap: the argument is not forgiving. If one branch of a selector list
  is unsupported or invalid the whole rule fails, so keep `:has()`
  selectors in their own rule. MDN: where `:has()` is unsupported the
  whole block fails, unless it sits in a forgiving list (`:is()`,
  `:where()`). [S5402][S20602]
- Trap: `:has()` cannot nest inside `:has()`, and pseudo-elements are
  not valid inside it. [S5402]
- Trap: a broad anchor such as `body:has(.menu-open)` forces the
  browser to re-check the whole tree. Keep the anchor close. [judgment]

## Nesting

- Rule: native nesting is parsed by the browser, not compiled, so the
  `&` selector and specificity follow the spec; it can shrink files
  and needs no preprocessor. [S5404]
- Starting point: nest at most three levels; use `&` for compound
  cases (`&:hover`, `& + &`).
- Trap: nesting raises specificity like the written-out selector would
  (an `&` inside `:is()` takes the most specific argument). A flat
  layer rule that "should win" can still lose. Read the specificity
  note before nesting inside a layer. [S5404]
- Support: Baseline since December 2023 (Chrome and Edge 120, Firefox
  117, Safari 17.2), widely available. [S20601]
- Ran here: `.n { & .m {...} }` applied in Chromium.

## Anchor positioning

- Rule: tether a popover, tooltip or menu to its trigger with CSS
  only: `anchor-name` on the trigger, `position-anchor` and
  `position-area` on the popover, `position-try-fallbacks` to flip when
  it would overflow. [S5405]
- Starting point: use it with the `popover` attribute so focus, Esc and
  the top layer come from the platform.
- Support (read 2026-12-14): Baseline newly available since 8 December
  2026: Chrome and Edge 157, Firefox 162, Safari 27. The popover
  attribute is newly available since January 2025 (Chrome 116,
  Firefox 125, Safari 17, iPhone 18.3). [S20601]
- Trap: a visitor on an older iPhone or Firefox has no anchor support
  for months. Ship a fallback: absolute position from the trigger's
  wrapper, inside `@supports not (position-area: top)`. [S5405]
- Ran here: Chromium 158 reported `anchor-name`, `position-area`,
  `popover` supported. Run `CSS.supports` in the visitor browsers you
  must serve (Chrome and Edge lead in the UAE; Safari on iPhone must
  still be tested). [judgment]

## Choosing

- Layers: fits a build that mixes a theme, a plugin and custom CSS
  (WordPress, Shopify apps). Misfit: a one-page site with one file.
- Container queries: fits a card, a pricing block or a form used in a
  sidebar and a full row. Misfit: a page-level shell whose layout
  depends on the screen; a media query is simpler.
- Subgrid: fits product grids, price tables, bilingual cards that must
  align. Misfit: a single row of equal items (plain grid).
- `:has`: fits form states and content-aware cards. Misfit: anything
  hot in a long list that animates (cost), or a rule the client's
  oldest supported browser cannot parse.
- Anchor positioning: fits menus and tooltips in a new build with a
  fallback. Misfit: a site that must work in the oldest iPhone
  Safari the analytics show, without a tested fallback.

## Scoping and component styles

- One primary approach per build (layers with plain CSS, CSS Modules,
  or utilities). Scoped styles (CSS Modules, framework component
  styles) end name clashes; layers end specificity fights. [S45713]
  [S45714]
- Library or headless components are restyled with the project's
  tokens inside the components layer. See
  [React and Next.js](react-and-nextjs.md), "Styling and component
  libraries".

## Quality gate

Done when the build's CSS has a layer order line, no `!important`
outside the utility layer, each component sized by its container, and
every newer feature has a `@supports` fallback or a recorded browser
decision in the hand-over note.
