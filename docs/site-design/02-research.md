# 02 Research: what I studied, what I took, why

Read from the agent's own libraries on 14 December 2026. Judgement and
technique only; no composition, picture or wording is copied.

## The field

Nearby sites are AI marketing and growth agencies. What the studied
pieces and the category share, in one sentence: every site in this
field opens with a dark gradient or a glowing orb, "AI-powered
growth", and three icon cards. That is the default (`defaults.md`,
`factura.md` and `rasa-mantle.md` weak versions). A UAE rival adds
stock smiles and a phone mock-up (`gulf-mashreq-neo.md`, weak
version: "nothing says Dubai"). I strike all of it.

## Studied pieces (skills/taste/library/websites)

- **`cat-labs.md`**: the hero is a live room you can see into; one
  screen is enough; the cost ("free") sits exactly where hesitation
  occurs. Took: the hero shows the product being used, not described.
  Left: the retro globe and the email field (sign-up is a separate
  product page).
- **`rasa-mantle.md`**: the diagram is the hero and scroll is the
  tour; one accent colour means "the part we are talking about now".
  Took: accent colour reserved for the active step. Left: the dark
  stage and the isometric scene (heavy, and the AI default).
- **`content-software.md`**: the page behaves like the product.
  Took: a site for an agency whose service is approvals should act
  out approval. Left: the neon gradient.
- **`xql-group.md`**: marketing measured in money; a starting price
  printed on a service row; a link that counts its evidence. Took:
  prices printed plainly on the row. Left: result figures (we have
  no results and will not invent any).
- **`slx-management.md`**: first person; a question in place of a
  brochure. Took: the voice, direct and plain. Left: the black hole.
- **`kohen-avocats.md`** (via `studied-sites.md`): a worried client
  wants the cost of the first step, not gravitas. Took: show the
  price and the first step before any claim.
- **`gulf-mashreq-neo.md`**: Arabic carefully mirrored, sliders
  included; one rounded family for both scripts; the cookie bar
  appeared on English only. Took: the mirrored build and the
  discipline of both languages equal. Left: the orange-everywhere.
- **`kvart-cafe.md`, via `studied-sites.md`**: one calligraphic word
  against a plain face. Took (as transfer, not evidence): one Arabic
  headline word set larger; no letter spacing (bilingual playbook,
  "Arabic type and motion rules" 4).
- **`wf-flipcards.md`**: terms behind a plus, not an asterisk. Took:
  limits stated openly in a short list ("what we do not do").

## Frameworks and playbooks that shaped the build

- **Build choice, rule 2**: a few pages changed by us only becomes
  static HTML or a generator on a CDN host. Hosting target is
  Cloudflare already (LEDGER 4hs).
- **Award techniques and the scene ladder**: take the lightest route
  that carries the idea. Depth by CSS 3D transforms is the lightest;
  WebGL only if the idea needs it.
- **Bilingual RTL**: a URL per language, `dir` in HTML, logical
  properties, `bdi` for numbers, true weights, no letter motion,
  mirror only what shows direction, do not mirror the wordmark.
- **Eight widths, hero first**: the hero is built alone, reviewed
  cold, then the rest.
- **Core Web Vitals and the performance budget**: LCP 2.5 s, INP 200
  ms, CLS 0.1, hero 1 MB, first load 3 MB on a throttled phone.
- **Website standard**: ten lines; stops include sideways scroll at
  390, no reduced-motion state, machine Arabic unread.
- **No dead ends**: every paid step has a way out.
- **Brand design references**: pick one for sector fit, one for tone.
  For sector (a software service with a priced menu) the useful
  property is calm, trust-first, flat depth, plain type (the
  fintech row of the reference table). For tone, restraint: one
  accent, one hero message. The live collection (awesome-design-md)
  was not read this run: not opened, and said so, rather than
  quoted from memory.

## The platform's own look (read-only clone)

- Tokens (`apps/web/src/theme/tokens.css`): ink `#10151c`, paper
  `#f4f6f8`, viridian accent `#0b6b57` (dark theme `#4fbfa3`), hover
  `#095446`, soft `#e6f3ee`, text muted `#5b6068`, divider `#e6e9ed`,
  surface `#ffffff`, dark ground `#0e1217`, dark surface `#171c24`.
  The ramp viridian 50 to 900 is used for tints.
- Rule in the platform: the accent is for the primary button, the
  active item and the focus ring; never body text. I follow it.
- Type: IBM Plex Sans with IBM Plex Sans Arabic. Display size 56,
  title 28, body 15 there; the site is taller in scale but the
  families, and the quiet scale, carry over.
- Motion tokens: 120, 200, 320, 480 ms; ease-out
  `cubic-bezier(0.2,0,0,1)`; transform and opacity only; hover
  motion only under `(hover: hover)`; reduced motion clamps to 0.01
  ms. Reused as they are.
- Logo: the outlined wordmark (Montserrat Bold "Mubin" and Light
  "Flow") and the M monogram tile, as SVG files. Reused unchanged;
  never retyped in another face; not mirrored in Arabic.
- Not taken: its HR and payroll content.

## What I could not do

- Open the live gallery sites; studies were judged from pictures by
  their makers, not clicked.
- Test on a real device or in Safari; the browser here is Chromium.
  Such items are written UNVERIFIED in the QA record.
