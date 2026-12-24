# Thumb zones and tap targets

Use when placing buttons, navigation and forms on a phone screen, or
when asked how big a tap target must be.

Map: how people hold phones from "Grip"; placement from "Zones"; sizes
from "Targets"; spacing from "Spacing"; traps from "Traps".

Verified: 2026-12-14 (every size on this page read from the issuing
page that day: W3C, Apple, Material, web.dev)

## Grip

A field study of people using phones in public found 49 per cent using
one hand, 36 per cent cradling the phone in one hand and tapping with
the other, and 15 per cent using two hands, and observed people
switching grips within a session [S49]. Design for one hand and a
thumb, and never assume the grip. The figures are from 2013 on the
phones of the day; screens are larger now, so the reachable fraction of
the screen is smaller. [judgment]

## Zones

On a 390 by 844 phone the lower third (y from about 560 px) is the easy
thumb zone; the top 100 px is the hardest corner to reach. [judgment]

- Primary actions (book, buy, send) go in the lower third or in a bar
  fixed to the bottom.
- Navigation: a bottom tab bar of 3 to 5 items for apps; for sites a
  top header with a menu button that opens a sheet reachable from the
  bottom half. [judgment]
- Destructive actions sit away from primary ones: 24 px or more apart,
  or behind a confirmation.
- Fixed bars cover content: add the bar's height to `scroll-padding`
  and to the page bottom padding so focused fields are not hidden
  [S81][S9].
- Keep the thumb path short: one column, one action per screen region.

## Targets

- Minimum on a phone: 44 by 44 CSS px for anything tapped, 48 for the main
  action; only a link inside a running sentence is exempt. WCAG's AA figure
  is lower [S4] and is not our line.
- Why 44: 44 by 44 CSS px [S5], which is the WCAG AAA level
  (2.5.5). Apple asks for a hit region of at least 44 by 44 pt, 60 by 60
  in visionOS [S19200]. Material asks for 48 by 48 dp, about 9 mm
  [S19201]; web.dev says 48 px, about 9 mm, and pads a 24 px icon up to
  that [S32]; Android's accessibility help says 48 dp [S60]. All read
  2026-12-14.
- Pack rule: 44 px minimum, 48 px for the primary action and for icon
  buttons in a dense bar. The checker flags 24 as a fail and under 44 as
  a warning. [judgment]
- A 24 px icon in a 44 px or 48 px button: the visual stays small, the
  hit area grows through `min-inline-size` and `min-block-size` or
  padding.
- Inline text links in a paragraph are exempt from the minimum under
  the WCAG exception for inline targets [S4]; give link lists in nav
  and footers the full target.

Built and run (390 by 844, touch emulation, console clean): a link and
a button with `min-block-size: 44px` measured 44 px high (83 and 64 px
wide). [judgment]

## Spacing

- Gap between neighbouring targets: 8 px at least; 12 to 16 px for
  frequently tapped pairs (quantity minus and plus, yes and no).
- Row tap: the whole row of a list is the target, not a small arrow.
- Fitts's law: time to reach a target depends on its distance and size
  [S45]; so make the main action large and near the thumb, small and far
  for the rare ones.
- Remove tap delay and double-tap zoom on controls with
  `touch-action: manipulation` [S75].

```css
button, a.btn, input, select { min-block-size: 44px; min-inline-size: 44px;
  touch-action: manipulation; }
```

## Traps

- Hover-only menus and tooltips: a phone has no hover; use tap and a
  visible label [S77].
- Close buttons of 24 px in the top corner: hard to hit; use a 44 px
  area, or a full-width "Close" in the lower half of a sheet.
- Sticky bars that stack (cookie banner, chat bubble, bottom nav):
  together cover more than 25 per cent of the height; limit to one.
  [judgment]
- Swipe-only gestures with no button: provide a visible alternative.
- Right-to-left: the thumb zone mirrors for left-handed use, not for
  language; the primary button stays at the bottom, on the start edge of
  the row.

## Choosing

- Bottom tab bar (3 to 5 items): fits an app or a booking product used
  daily, where users switch between sections. Does not fit a brand
  site visited once; a top header with a menu sheet costs less and
  hides nothing.
- Sticky bottom action bar: fits a page with one clear action (book,
  call, WhatsApp, buy). Does not fit a page with two equal actions:
  the bar picks a winner. Near alternative: one primary in the bar and
  the second in the page body.
- Floating action button: fits one frequent create action in an app.
  Does not fit content sites, where it covers text and the footer.
- 44 px against 48 px targets: 44 px for text and form controls in a
  normal layout; 48 px for icon-only buttons and any target in a
  bar the user taps with one thumb while walking. The WCAG floor is
  24 px [S12503]; the pack's 44 is a judgment, not the legal line.
- Top-right controls (close, share): leave them where convention puts
  them, but add a swipe or a bottom path for the same job on a tall
  phone; never make the only close a corner icon.

Traps: a fixed bar plus a cookie banner plus the browser's own bar
leaving 300 px of live screen; a tiny close icon with a 44 px visual
and a 16 px hit area; spacing between targets measured edge to edge in
the design file but not in the browser after padding is reset.
