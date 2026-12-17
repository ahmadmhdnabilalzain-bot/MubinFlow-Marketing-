# Art direction: the client app (w-app-design)

One idea: **a calm, warm studio with one lit corner.** Paper-warm
ground, white cards that rest on a hairline, one deep-teal panel per
screen that carries the headline and the picture, and a single accent.
Derived from what the references do well (type scale and restraint from
Linear and Notion, lit depth and big numerals from Stripe and Mercury,
floating glass and material craft from Arc and Vercel, motion discipline
from Framer); nothing is copied (4lc).

## Type (all SIL Open Font Licence 1.1, texts in `app/fonts/`)
- Latin: **Bricolage Grotesque** for display (titles, figures, prices),
  **Inter** for text. Arabic: **Noto Kufi Arabic** for display, **Noto
  Sans Arabic** for text. Self-hosted through `next/font/local`; the
  app loaded no web face before.
- Scale: titles 32 px phone, 48 px desktop; one figure size per role.
  Arabic is set larger (16.5 px) and looser (line 1.85), tracking off,
  Kufi for h1/h2: designed for Arabic, not the Latin layout mirrored.
- Digits: **Latin digits throughout Arabic screens** (`ar-AE`), never
  mixed; prices are "AED" and the figure in both languages.

## Colour (tokens in `app/globals.css`, each with a dark form)
Paper `#f5f3ee`, card white, ink `#13181a`, hairline `#e3dfd4`. Accent
teal `#0a6b5f` (dark: `#46c5b4`). `deep` teal panel for the hero; `gold`
for rare highlights; `warn` and `bad` only for states. Muted text holds
4.5:1 on paper, card and wash (a test). Dark is not inverted light: a
near-black teal ground, raised cards, luminous edges.

## Depth and surface
Three rungs: **rest** (hairline plus a soft long shadow plus a lit top
edge), **lift** (on reach: rises 2 px, accent-tinted shadow), **float**
(menus, sheets, the tab island). The header and the phone tab bar are
frosted glass. The hero panel is deep teal with a lit corner and a faint
grain. Radius 20 px cards, 28 px hero, 16 px buttons.

## Imagery
Our own pictures only: the client's real pieces (a tilted preview of
the next piece for approval on the hero) and three pictures made through
the metered route (`tools/app-art.mjs --ui`: silk, still life, paper
shapes) used as a soft light under deep panels and above empty states.
No stock, no rival pictures.

## Icons
Lucide, one weight (1.6), always in a tinted chip with a lit top edge.

## Motion (CSS only, no GSAP)
Rise-in with a 60 ms stagger on arrival; press scale on touch; cards
lift on reach; the progress ring and bars draw themselves; folds open
smoothly. All under `prefers-reduced-motion: no-preference`.

## Density
Home: one hero, then a bento of four doors. Waiting: one decision per
card, picture left and action right. Plan: one receipt panel, three tier
cards, prices as big dirhams with quiet fils, long explanations behind
"What this means". Figures: big readings, chart under each. Chat:
bubbles with avatars. Set-up: a six-step rail. Help lives in the header
(a sheet under it on a phone), never over the bar or content.
