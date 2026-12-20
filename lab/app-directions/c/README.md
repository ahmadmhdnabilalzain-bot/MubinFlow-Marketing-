# Direction C: UAE modern luxe

Clickable prototype, plain HTML, CSS and JS. Open `signin.html` from
`file://`; no build step. Switch language with the toggle (EN, AR).

## The idea in three lines

1. Deep sand, ink and one precious accent (gilt), with architecture
   drawn from the arch and the joined eight-point star, never kitsch.
2. Glass layers over sand; ink panels carry the moments of decision.
3. Arabic is a hero in both languages: each title is set in both, the
   active language large and the other beside it as an equal. The
   client always feels a senior team at work (live line, specialists).

## Screens

`signin.html` (email, six-digit code), `home.html` (live progress
ring, team, jobs), `concepts.html` (the pick: five full-page
concepts, confirm sheet, seal), `job.html` (website preview as hero,
stage, change request with round counter, hold-to-approve),
`messages.html`. State flags for shots: `?step=code`, `?state=confirm`,
`?scroll=chg|appr`, `?state=approved`, `?still=1` (no auto-scroll).

## References and what was taken

- Pentagram, Instrument: type as the picture; a bilingual headline
  that is the page, not a label above it.
- Locomotive, Active Theory: one orchestrated moment (the seal after
  the pick, the ring), not scattered effects.
- Linear: calm density, one accent, state shown in the component.
- Arc: glass bars floating over content (the phone tab bar).
- Revolut: a held press for an irreversible act (hold to approve).
- Apple: restraint, large type, motion that confirms an action.
- Stripe: considered gradients, soft depth on cards, clear hierarchy.

## Fonts (all SIL Open Font License 1.1, bundled in `fonts/`)

| Role | Font | Licence file |
|---|---|---|
| Display, Latin | Cormorant Garamond | `LICENSE-Cormorant.txt` |
| Display, Arabic | Amiri | `LICENSE-Amiri.txt` |
| Interface, both scripts | IBM Plex Sans Arabic | `LICENSE-IBMPlex.txt` |

`css/fonts.css` joins Cormorant and Amiri into one family `Display`
with `unicode-range`, so a mixed line picks the right face.

## How it maps to the Next.js app

- `tokens.json` becomes `theme.extend` in Tailwind (colour, font,
  radius, ease) plus CSS variables for glass and shadow.
- Fonts load with `next/font/local`, same files, same ranges.
- `dir` and `lang` on `<html>`; layout uses logical properties only,
  so RTL needs no second stylesheet.
- Components to build: `Shell` (rail and tab bar), `LiveLine`,
  `Ring`, `Octagon` avatar, `Trail`, `Rounds`, `HoldButton`,
  `ConceptFrame`, `Sheet`, `Seal`. Strings move from `js/i18n-*.js`
  to the existing message files.
- The five concept pictures are placeholder art made in CSS and SVG;
  in the app they are the real concept previews.

## Motion and access

All motion sits behind `prefers-reduced-motion`: no line rotation,
no stroke draws, no spin; states appear at once. Focus rings are
visible; the hold button also works by keyboard (hold Space or Enter).

`shoot.cjs` writes the screenshots (Playwright, 2x) into `shots/`.
Content is fictional; no claim of compliance or certification.
