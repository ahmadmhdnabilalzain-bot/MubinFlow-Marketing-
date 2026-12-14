# Colour roles, dark mode and focus states

Use when naming colours for an interface, adding dark mode, or fixing
focus, hover and error colours. The colour maths (OKLCH) is in the
web-developer pack's colour-tokens-oklch framework; this file holds
roles, numbers and states.

Map: roles from "Roles"; contrast from "Contrast"; dark mode from
"Dark mode"; focus from "Focus"; modes from "Modes".

Verified: 2026-12-14. Read today: WCAG contrast 4.5:1 and 3:1 large text, 18
pt or 14 pt bold [S11]; non-text 3:1 [S8]; focus appearance, 2 CSS px and 3:1
between states [S10]; focus not obscured [S9]; MDN :focus-visible [S17] and
prefers-color-scheme [S18].

## Roles

Name colours by job, never by hue: `bg`, `surface`, `surface-2`, `fg`,
`fg-muted`, `line`, `accent`, `accent-fg`, `danger`, `success`,
`warning`, `focus`. Components use only roles. A brand has one accent
and a neutral ramp of 8 to 10 steps; status colours are separate.
[judgment]

- 60-30-10: about 60 per cent neutral surface, 30 per cent secondary
  surface and text, 10 per cent accent. [judgment]
- The accent marks the next action, not decoration.
- Status colours always pair with an icon and text [S8].

## Contrast

- Body text 4.5:1; large text (24 px, or 18.66 px bold) 3:1 [S11].
- Controls, icons and focus rings 3:1 against adjacent colours [S8].
- Placeholder, hint and disabled text: hints need 4.5:1; truly disabled
  controls are exempt but still need a reason in text.
- Text on photos: use a scrim so each text pixel clears 4.5:1; check the
  worst part of the image.
- Never compute by eye: measure with a tool, unrounded (2.999 fails 3)
  [S8].

## Dark mode

- Respond to the system with `prefers-color-scheme` [S18][S33] and declare
  support with `color-scheme: light dark` so form controls and scrollbars
  follow [S70]. Offer a manual switch stored in the user's browser.
- Do not invert. Build a second ramp: background `#101318` to `#14171c`
  (not pure black), surfaces one or two steps lighter, text `#e8eaee`
  (not pure white), accent lightened (the test used `#0b5fff` on light
  and `#7fa8ff` on dark) [judgment].
- Desaturate large coloured areas; keep brand colour for small areas.
- Elevation by lighter surface, not shadow.
- Images: lower brightness slightly (`filter: brightness(.9)`); give
  logos on transparent backgrounds a dark variant.
- Check contrast again in both modes; the same roles must pass in each.

Built and run: under an emulated dark scheme the roles flipped (body
background rgb(16, 19, 24)); the console was clean. Contrast was not
measured on that page.

## Focus

- Never remove focus. `outline: none` or 0 removes the default and leaves
  keyboard users lost [S71]; replace it with `:focus-visible` [S17].
- Pack focus ring: `outline: 3px solid var(--focus); outline-offset:
  2px`, 3:1 against both the control and the page; the indicator is at
  least 2 CSS px thick with a 3:1 change between focused and unfocused
  [S10].
- Built and run: Tab focus showed a 3 px solid ring in both schemes. In
  Chromium the ring also stayed after a mouse click once the user had
  used the keyboard; the heuristic depends on the last input, so test
  with the keyboard.
- A focused item must not be fully hidden by a sticky header or bar [S9];
  add `scroll-padding-block` equal to the bar height [S81].
- Focus order follows reading order; in RTL pages keep the DOM in
  reading order, not visual order tricks.
- Windows forced-colours mode: use real borders and outlines, not
  background-only cues, and test `@media (forced-colors: active)` [S84].

## Modes

- `prefers-contrast: more`: raise text and border contrast, remove
  translucent fills [S83].
- `prefers-reduced-motion: reduce`: drop non-essential transforms and
  shimmer [S69].
- Print: black on white, show URLs of links, drop shadows. [judgment]

## Choosing

Pick by the brief. [judgment]

- Light only: fits a brand site, a service page and print-like pages;
  one palette to check. Does not fit a product used at night.
- Light and dark by system setting: fits an app or a tool used for
  long sessions. Costs a second set of every role and a contrast check
  on each; build dark from roles, not by inverting.
- A dark brand page by design: fits cinema, nightlife or tech
  brands; check body text at 7:1 where space allows, because glare
  makes thin light text bleed.
- Focus ring: a 2 px ring offset 2 px, 3:1 against the ground, always
  on `:focus-visible`; removing it fits nothing. Near alternative for a
  dark control: a double ring (light inside, dark outside).
- Accent colour as a button fill against text colour: a fill needs 4.5:1
  for its label and 3:1 against the page [S12516]; if the brand colour
  fails, darken it for text and keep the brand tone for fills.

Traps: grey text on a tinted card; a dark mode with pure black and
pure white (halation); focus drawn only by colour.
