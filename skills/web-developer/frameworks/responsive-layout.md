# Responsive and adaptive layout

Use when designing or reviewing layouts across phone, tablet and
desktop, in both directions of text. The markup and CSS rules live in
[HTML and CSS](html-css-foundations.md); this file decides the layout.

Verified: 2026-12-14; additions sourced 2026-12-16

Map: "What a senior decides" is the order of work; "Numbers" are pass
or fail; "Phone and tablet specifics" covers test ranges, safe areas,
keyboard, hover and crops; then patterns, container queries, Choosing,
failure modes.

## What a senior decides, in order

1. **Design the phone first.** Most UAE paid traffic arrives on phones
   [judgment]; read the client's own split in analytics before the
   first wireframe. Done when the share by device is written down.
2. **Choose fluid or adaptive per element.** Fluid (percent, `fr`,
   `clamp()`) for text, grids, images. Adaptive (a different layout
   at a breakpoint) only where one arrangement cannot serve both.
3. **Set breakpoints where content breaks.** Widen the window until a
   line is too long (over about 75 characters) or a column too narrow;
   that is the breakpoint. Expect two or three: about 768 and 1200 px.
   [judgment] Never one per device model.
4. **Use container queries for components.** A card or a form block
   that lives in a sidebar and a main column responds to its own
   container, set with `container-type: inline-size`. [S206]
5. **Design touch, not hover.** On a phone anything tapped is 44 by 44
   CSS px or more (48 preferred for icon-only buttons), 8 px apart. 24
   by 24 is the AA floor, for desktop-only controls [S10][judgment].
   Nothing essential waits behind hover.
6. **Plan the thumb zone.** Primary action in the lower half of a
   phone screen, as a fixed bar only if it never covers the form or
   the consent banner. [judgment]
7. **Look at every width of the list (320, 390, 768, 1024, 1440, 1920 px and a
   phone held sideways).** Render and look at 320 to 1920 px in both languages
   ([every width of the list](../playbooks/eight-widths.md)); add 200% text and
   landscape on a phone.
8. **Keep one navigation.** Same items, same order, same labels at
   every breakpoint; only the form changes (bar to menu button).
   A site that reorders or renames items between widths loses
   returning visitors. [judgment] Task flows (checkout, forms, menus)
   stay familiar; be unconventional only in the sections that carry the
   idea. See [familiar patterns](
   ../../design-foundations/interface/navigation-cards-tables.md).

## Numbers that decide pass or fail

- Reflow: content works at 320 CSS px wide without two-direction
  scrolling (WCAG 1.4.10), except data tables and maps. [S10]
- Orientation: no lock to portrait or landscape (1.3.4). [S10]
- Text spacing: no loss of content when line height is 1.5 times,
  paragraph spacing 2 times, letter spacing 0.12 times the size
  (1.4.12). Test with a bookmarklet or a user style. [S10]
- Resize: text scales to 200% without loss (1.4.4). [S10]
- Layout shift 0.1 or less: reserve image and banner space. [S1]
- Line length 60 to 75 characters; Arabic reads best near the shorter
  end [judgment].

## Phone and tablet specifics

- Test ranges: phone 320 to 480, tablet portrait 768, tablet landscape
  1024, small laptop 1280, desktop 1440 to 1920; also each value just
  either side of a breakpoint, and a phone held in landscape.
  [judgment]
- Safe areas: with `viewport-fit=cover` in the viewport meta, pad fixed
  bars with `env(safe-area-inset-bottom)` and the side insets so a
  notch or home bar never covers the action. [S45606][S45605]
- On-screen keyboard: it can cover a fixed bottom bar or the focused
  field. Test each form with the keyboard open; `interactive-widget=
  resizes-content` in the viewport meta makes the layout shrink to the
  free space, and `env(keyboard-inset-height)` exists where the
  VirtualKeyboard API is on. [S45606][S45605]
- Browser chrome: size full-screen sections with `svh`, not `vh`
  (see Failure modes). [S12311]
- Hover: nothing essential waits behind hover. Gate hover-only
  decoration with `@media (hover: hover)`; where `hover: none`, show
  the state at rest. Size by `pointer: coarse` (44 px) against `fine`.
  [S45607][S45608]
- Art-directed crops: `srcset` and `sizes` only change size; use
  `<picture>` with `<source media>` to give the phone a different crop
  with the subject kept, not a shrunk desktop frame. [S45616]
- Intrinsic sizing: let content set size with `min-content`,
  `fit-content()` and `minmax(0, 1fr)`; a grid item with `1fr` and long
  content overflows because its minimum is `auto`. [S45626]
- Overflow: set `min-width: 0` on flex and grid children that hold long
  text, and `overflow-wrap: anywhere` for long Arabic words, URLs and
  codes; `anywhere` counts the break in sizing, `break-word` does not.
  [S45625][S45626]
- Page length: a long phone page needs chunks, anchor links to the
  parts and a short summary first; scroll fatigue loses the action.
  [judgment]
- Battery and heat: no continuous full-screen blur, parallax or video
  loop on phones; give the phone a still. [judgment]

## Layout patterns that work

- Stack, then split: single column on phone, two columns at 768 for
  content and proof, never a row of equal cards.
- Tables: on phone, turn rows into labelled cards or scroll the table
  inside its own region with a visible hint.
- Navigation: a visible primary action and a menu button on phone.
  Booking, buying and paid landing pages show a full bar from 1200; a
  brand or experience page may use a menu button with a full-screen
  drawer at every width, the main action visible in both. Keep the logo
  and the action on a paid landing page. [judgment]
- Images: art-directed crops with `srcset` and `sizes`; focal point set
  so a face survives the 4:5 phone crop. See
  [media and fonts](media-and-fonts.md).
- Direction: write layouts with logical properties and test the
  mirrored version; only directional icons mirror. See
  [bilingual RTL](../playbooks/bilingual-rtl-pages.md).

## When the standard move is wrong

- A fixed "sticky everything" mobile page: header, banner and action
  bar can take a third of a 640 px viewport. Cap fixed UI at 20% of
  the viewport height. [judgment]
- Hiding content on mobile to save space: mobile-first indexing reads
  the mobile page, so hidden primary content hurts ranking. [S142]
- Menu button on desktop on a booking or buying page: hides the
  navigation that converts.

## Container or viewport query: how to set it

Declare the context on the wrapper, then ask it: `container-type:
inline-size` makes the wrapper a size container, `container-name`
lets a rule target one by name, and `@container (min-width: 30rem)`
applies rules to its children. [S12312] Rules:

- Query the container for components (card, form block, price table),
  the viewport only for page-level shells (header, grid columns).
- Name the container once the page has two or more; an unnamed query
  matches the nearest one and breaks when someone adds a wrapper.
- Trap: an element cannot query itself; the rule styles descendants,
  so the container needs a child to style. [judgment]
- Trap: `container-type: size` also needs a set height, because the
  element stops sizing from its content; use `inline-size` unless the
  design needs both axes.
- Trap: a container query that changes the container's own width loops.
  Keep what you change inside the container. [judgment]

## Choosing

- **Media (viewport) queries**: the page shell, navigation, one-off
  landing pages. Fits every brief; wrong for a card reused in a
  sidebar and a main column.
- **Container queries**: a design system, a product card used in a
  grid and a drawer, a configurator panel. Wrong where a client's
  browser list lacks support; check the client's analytics first.
  Near alternative: `clamp()` fluid values, which need no query.
- **Fluid only (`clamp()`, `fr`, `minmax()`)**: type and spacing that
  change smoothly. Wrong for a layout that must change shape.
- **Adaptive (separate arrangement)**: a data table to cards, a mega
  menu to a drawer. Keep these to two or three.
- Decide by reuse: one place, use a media query; many places, use a
  container query. [judgment]

## How this agent gets the result

- Screens: `site_look` with `view` set to `desktop` and `mobile`
  gives pictures and measured facts for one page each.
- Responsive previews in Figma, Webflow, Framer: `packages/site-judge` and
  `packages/web-capture` run the agent's width list instead.
- Real devices: not available to the agent; use the emulated phone runs of
  `packages/web-capture` (touch, phone
  agent) and say that no real handset was used.

## Failure modes

- Desktop layout shrunk, not rebuilt, so the primary action sits
  below three screens on phone. Catch: first screen at 390 by 844.
- Hero `100vh` cut by the browser toolbar; use `100svh`. The vendor
  reference says every default viewport unit (`vh`, `vw`) equals its
  large version today (`lvh`), so `vh` is the one the toolbar hides.
  Use `svh` for a hero that must show whole, `dvh` for a panel that
  should follow the toolbar as it moves, `lvh` for a backdrop that may
  sit under it. `dvh` changes while scrolling, so never put layout
  that must stay still inside it. [S12311]
- Horizontal scroll at 320 px caused by one wide element. Catch: the
  320 px test.
- Arabic layout that mirrors a carousel's controls but not its order.

## Worked example: Sahaab Skin Clinic

Booking page, phone first: offer and WhatsApp button on screen one at
390 by 844; form of 3 fields below; doctors as a swipe row with the
first card half visible; two breakpoints, 768 and 1200. The 1.9 MB
hero is replaced by a 90 KB AVIF crop per breakpoint; the layout
shift of 0.18 falls because every image has a reserved ratio.
