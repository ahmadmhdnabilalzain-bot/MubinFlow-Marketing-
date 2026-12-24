# Anchor positioning: tooltips, menus and mega-nav without a library

Verified: 2026-12-15

Read when a tooltip, dropdown, menu or mega-nav must sit beside its
trigger and stay on screen. Write CSS anchor positioning with the
`popover` attribute and drop the positioning script (Popper,
Floating UI and the like). [judgment]

## Technique

Name the trigger as an anchor, tie the popover to that name, pick a
cell of the anchor's grid, and list fallbacks for when it would
overflow. The browser re-places it on scroll and resize; the platform
gives the top layer, light dismiss and Esc. [S41124][S41125]

```html
<button class="trigger" popovertarget="m">Menu</button>
<div id="m" class="menu" popover>
  <a href="/work">Work</a> <a href="/contact">Contact</a>
</div>
```

```css
.trigger { anchor-name: --menu-t; }
.menu { margin: 0; padding: 12px; min-width: 200px; }
.menu { position: fixed; inset: auto 16px 16px 16px; } /* fallback */
@supports (position-area: block-end) {
  .menu {
    inset: auto;
    position-anchor: --menu-t;
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline;
  }
}
```

The default is the bottom-sheet rule: where anchor positioning is
missing the menu opens as a sheet at the foot of the screen, with
no script. The `@supports` block replaces it. Use logical areas
(`block-end`, `span-inline-start`), not `bottom` and `left`, so the
menu mirrors in Arabic. [judgment]

Measured here (Chromium 158, 800x600): button at the top right, the
menu opened below it with its right edge on the button's right edge
(554 to 780 against the button's 715 to 780); with `dir="rtl"` the
menu's left edge sat on the button's left edge (20). With the button
moved to the foot of the screen, `flip-block` placed the menu above
it (493 to 555, button top at 555). Esc closed it. [judgment]

## Support, read 15 Dec 2026

From the browser-compatibility data behind MDN [S41123]:

| Property | Chrome | Firefox | Safari |
| --- | --- | --- | --- |
| `anchor-name` | 125 | 147 | 26 |
| `position-area` | 129 | 147 | 26 |
| `position-try-fallbacks` | 128 | 147 | 26 |
| `position-anchor` | 151 | 151 | 27 |
| `popover` attribute | 114 | 125 | 17, iPhone 18.3 |

The Baseline data (web-features) dates the whole feature newly
available from 8 December 2026: Chrome and Edge 157, Firefox 162,
Safari 27. [S20601] The data lists
`position-anchor` later than the others (Chrome and Firefox 151,
Safari 27), so test the whole set with `CSS.supports` in the
browsers you serve; do not infer it from one property. A phone that
has not updated falls back to the sheet.

## Choosing

- Tooltip on hover or focus: a `popover="manual"` element that
  script opens with `showPopover()` on `pointerenter` and `focus` and
  closes on `pointerleave` and `blur`. Touch has no hover, so the
  text must also exist in the page. [judgment]
- Menu or mega-nav: one popover per panel, anchored to its trigger;
  a wide panel uses `position-area: block-end span-all`.
- Never use it for a dialog that needs focus trapping: use
  `<dialog>`.

## Traps

- `margin: 0` on the popover: the browser's popover style centres it
  with auto margins, which fights the area.
- Two triggers with one `anchor-name` on a page: the later one wins;
  name each, or set the name from script just before opening.
- A fallback that hides the menu off screen. `flip-block, flip-inline`
  only flips; test at 375 wide with the menu open.
- Motion: animate `opacity` and `translate` only; the position is
  the browser's.

## Phone and right to left

At 375 the sheet fallback is the right design on a phone anyway: a
tooltip anchored near a thumb is covered by the thumb. Use
`@media (max-width: 700px)` to keep the sheet on phones regardless of
support. In Arabic the logical areas flip by themselves (measured
above); check mirrored icons separately.

## Sources

[S41123] compat data. [S41124] `anchor-name`. [S41125] `position-area`.
