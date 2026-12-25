# Icons, shadows, radii and borders

Use when choosing icon sizes and stroke, elevation, corner radius and
border weight, or when a design looks inconsistent.

Map: icons from "Icons"; radii from "Radii"; shadows from "Shadows";
borders from "Borders"; consistency from "System".

Verified: 2026-12-14. Read that day: WCAG non-text contrast 3:1 [S8][S12516];
target size 44 px [S5]; MDN prefers-color-scheme [S18]. Icon, radius and
shadow sizes are the pack's own [judgment].

## Icons

- Sizes: 16 (inline with 14 to 16 px text), 20 (buttons and fields), 24
  (default), 32 (feature lists), 48 (empty states). [judgment]
- One family, one stroke: 1 to 1.25 px on screen interface icons, 1.25
  px at 16 px and below; filled for selected, outline for default.
  Print, signage and pictogram sets keep their own heavier line.
- Do not mix icon styles: filled, outline, hand-drawn and 3D never share
  a screen. The one allowed pair is outline default with a filled
  twin for "selected", and the rule is written in the design notes.
- Touch area: always 44 px around any icon that acts [S5].
- Name every icon button (`aria-label`); decorative icons get
  `aria-hidden="true"`. An icon alone is rarely understood; add a label
  except for the universal ones (close, search, menu).
- Colour: 3:1 against the background for icons that carry meaning [S8].
- RTL: flip arrows, chevrons and back and forward; keep logos, play and
  checkmarks ([mirroring](../space/rtl-mirroring.md)).
- Format: inline SVG with `currentColor`, sprite for 10 or more; icon
  fonts only if the project already has one.
- Currency: the dirham sign is not in the measured fonts; see
  [numerals](../type/hierarchy-and-numerals.md).

## Radii

- Scale: 0, 4, 8, 12, 16, 24, 999 (pill) px. [judgment]
- Controls (inputs, buttons): 8 to 12 px. Cards: 12 to 16. Sheets and
  large images: 16 to 24. Chips and avatars: 999.
- Nested radius: inner radius = outer radius minus the padding, so
  corners look concentric (outer 16 and padding 8 gives inner 8).
- On websites the web developer's never list, items D3 and D4, bans
  rounded cards and pill buttons, pill filter bars and chips as
  controls, and the never list wins there. The 12 to 16 card and 999 pill
  values below are for apps, admin screens and other surfaces.
- One radius family per brand: sharp (0 to 4: serious, legal), soft (8
  to 12: friendly), round (16 and up: playful). Do not mix soft cards
  with sharp buttons.

## Shadows

- Elevation levels: 0 flat; 1 resting card; 2 raised (menu, popover); 3
  overlay (modal, sheet). Built and run:

```css
--sh-1: 0 1px 2px rgb(16 24 40 / .08);
--sh-2: 0 4px 12px rgb(16 24 40 / .12);
--sh-3: 0 16px 40px rgb(16 24 40 / .18);
```

- Shadow colour is the page's dark tone at 8 to 18 per cent; offset y
  larger than blur-free x; x = 0.
- Dark mode: shadows vanish; use a lighter surface and a 1 px border
  instead (built: `--sh-1: 0 0 0 1px #2c333d`) [S18].
- Do not stack a shadow and a heavy border on the same card.
- Layered shadows cost paint on phones; no more than two per element,
  and none on a large animated area. [judgment]

## Borders

- 1 px for separators and cards; 2 px for emphasis and selected states;
  3 px outline for focus.
- A border that defines a control (input, outlined button, checkbox)
  needs 3:1 against the background [S8]. A decorative separator may be
  lighter.
- Divider colour: the text colour at 10 to 15 per cent; check it on both
  themes.
- Use `outline` for focus and `box-shadow` for rings that follow radius;
  `outline: none` is a fault unless replaced [S71].

## System

1. Define radius, shadow, border and icon sizes as tokens; no raw values
   in components (the web-developer pack's design-system-and-tokens).
2. Check consistency on a screen: count distinct radii (max 3), shadows
   (max 3), stroke weights (max 2), icon sizes (max 4).
3. The checker `scripts/check-scale.mjs` flags unlisted spacing and type
   values; add radii by eye.

## Choosing

- Outline against filled icons: outline fits navigation and quiet
  UIs; filled fits an active state or a small size. Use one style in
  a set, and a filled twin only for "selected".
- Icon set: draw from one family at one stroke (1 to 1.25 px).
  Open-licence sets fit most work; read the licence file before
  shipping, and never mix sets.
- Radii: one radius step per component class (8 for controls, 12 to 16
  for cards, full for pills). Sharp corners fit a serious or
  editorial brand; large radii fit friendly consumer brands.
- Shadow against border: border fits dense data and flat styles;
  shadow fits floating layers (menus, sheets). Never both on one
  surface.
- Direction-bearing icons (arrows, back, send) mirror under right to
  left; clocks, logos and media controls do not.

Traps: three shadow depths on one card; a border at 1 px #ddd on white
(under 3:1 when it is the only cue for an input) [S12516]; icons
without a text label in a first-time flow.
