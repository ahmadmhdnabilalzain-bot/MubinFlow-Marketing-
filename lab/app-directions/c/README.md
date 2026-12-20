# Direction C: UAE modern luxe (v2, raised bar)

Clickable prototype, plain HTML, CSS and JS, no build step. Open
`signin.html` from `file://`. Language and theme toggles sit in every
header; both are remembered.

## The idea in three lines

1. A neutral warm base, ink for decisions, one gilt accent. Colour
   carries meaning only; the joined eight-point star and the arch
   appear as structure (avatars, concept thumbnails, progress), not
   decoration.
2. A bilingual pair on every title: the active language large, the
   other beside it as an equal, in one font family pair.
3. A senior team is always visibly on the order: a live line, people
   with presence dots, activity with times.

## Screens (EN and AR, phone 390 and desktop 1440, light and dark)

`signin.html`, `home.html`, `messages.html` (service chat),
`concepts.html` (five concepts, the pick, the seal), `pay.html`,
`job.html` (live progress, change rounds, hold to approve),
`approve.html` (content approval), `delivery.html`, `support.html`.

States on every screen with `?state=loading|empty|error|offline`.
Others: `signin.html?step=code|bad`, `pay.html?pay=ready|waiting|
confirmed|failed`, `concepts.html?state=confirm|sealed`,
`job.html?state=approved`, `approve.html?state=approved`,
`delivery.html?state=downloaded`, `support.html?state=sent`.
Add `&theme=dark`, `&lang=ar`, `&grid=1` (8 pt overlay).

The payment screen shows no amount: a skeleton stands where the
figure from the price list will go.

## System

- Type: IBM Plex Sans (Latin) with IBM Plex Sans Arabic, one pair,
  both SIL OFL 1.1, bundled in `fonts/` with licences. Six sizes per
  breakpoint (12, 14, 16, 24, 40 or 32, 64 or 48), tabular figures,
  Western digits.
- Grid: 8 pt; 4 pt for the 44 px touch size and hairline detail.
  Radius 8, 16, 24, pill. Elevation e1 to e3.
- Colour: light and dark token sets in `css/tokens.css`; contrast in
  `tokens.json`.
- Icons: one set in `js/icons.js`, 1.5 stroke, sizes 16, 20, 24.
- Motion: 150 to 250 ms ease-out only for state changes; everything
  off under `prefers-reduced-motion`.
- RTL: logical properties throughout; the progress ring, trail,
  carousel, swipe direction, icons and number placement mirror.

## References

Linear (calm density), Stripe (hierarchy, depth), Apple (restraint),
Arc (glass bars), Revolut (held press for an irreversible act),
Pentagram and Instrument (type as the picture).

## How it maps to the Next.js app

`tokens.json` becomes Tailwind `theme.extend` plus CSS variables for
light and dark. Fonts via `next/font/local` with the same files.
Components to build: Shell, LiveLine, Ring, Octagon, Trail, Rounds,
HoldButton, ConceptFrame, Sheet, Seal, StateBlock (skeleton, empty,
error, offline), Toast. Strings move from `js/i18n-*.js` to the
existing message files.

`shoot.cjs` writes `shots/` (Playwright, 2x); `sheets/` holds
same-size sheets of these screens. Content is fictional; no claim of
compliance or certification.
