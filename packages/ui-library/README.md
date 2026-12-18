# @payroll/marketing-ui-library

Original React components for marketing sites: heroes, navigation,
pricing, proof, features, forms, footers, galleries, counters,
timelines, FAQ, calls to action and cards. 48 components in 14 families.
Every one works in English and Arabic (Modern Standard Arabic, right to
left), in light and dark, and wears a brand's colours from its
DESIGN.md. Made by MubinFlow; no rival code, picture or font is in it
(see LICENSE: CC0-style, ours).

## Use

```tsx
import { MarketingHeroSplit, MarketingProvider,
  marketingThemeFromDesignMd } from "@payroll/marketing-ui-library";

const theme = marketingThemeFromDesignMd(designMdText); // or leave out

<MarketingProvider lang="ar" mode="dark" theme={theme}>
  <MarketingHeroSplit title="..." actions={[...]} />
</MarketingProvider>
```

`MarketingProvider` sets `lang`, `dir`, the mode and the brand tokens on
one wrapper and adds the styles (`MARKETING_CSS`, one string; pass
`withStyles={false}` if the page already carries it). Without a theme it
uses the MubinFlow palette. `mode` is `light`, `dark` or `auto`.

## Theming from DESIGN.md

`marketingThemeFromDesignMd(md)` reads the note that
`@payroll/marketing-brand-kit` writes (`designMd`): ink and paper,
the accent, type, spacing, radius and motion. It throws if ink and paper
are missing or name a colour the note does not list. The accent is the
first of accent, primary, ink that text can sit on at 4.5:1; the text
colour on it is chosen the same way. Font names are the ids in the note:
the site must load a font under that family name.

## What every component has

- Props documented, with a semantic table of its parts, in
  `docs/components/<id>.md` (made by `pnpm docs` from the code).
- Keyboard and screen-reader behaviour, written down and tested.
- Reduced motion: nothing moves for a visitor who asks for less; the end
  state shows at once. Motion is transform and opacity only.
- Targets of 44px or more, in both languages; a 3px focus ring.
- Logical CSS (start and end, never left and right), so Arabic is a
  mirror and not a patch. Prices and dates use Western digits.

## Tests

- `tests/render.test.tsx`: each component on the server, four ways
  (en/ar by light/dark), and every part its docs list is in the markup.
- `tests/browser.test.ts`: each component in Chromium at 390 and 1440
  wide, four ways: accessible names, ids and references, headings,
  44px targets, text contrast, no sideways overflow; plus reduced motion
  and right-to-left layout.
- `tests/interact.test.ts`: keyboard behaviour in both languages.
- `tests/theme.test.ts`: tokens from a real DESIGN.md.

There is no axe dependency in the repository, so `src/audit.ts`
(`marketingAudit`) does the same kind of checks in any DOM.

```
pnpm --filter @payroll/marketing-ui-library test
pnpm --filter @payroll/marketing-ui-library docs        # rewrite docs
pnpm --filter @payroll/marketing-ui-library capture     # pictures, loops
```

## Gallery and pictures

`scripts/build-gallery.ts` bundles every component into one page
(`?lang=ar&mode=dark&only=tabs`). `scripts/capture.ts` shoots it:
`lab/w-component-library/covers/<id>-1440.webp` and `-390.webp`, and a
12 second loop `loops/<id>.mp4` that fades between light, dark, Arabic
light and Arabic dark. `catalogue.json` lists everything.

Nothing here claims compliance with any law or standard; the checks are
measured by script, not a certificate.

## The look and how it is judged

The look is made from a few tokens on `.mf-root` (hairline, card fill,
three shadows, a glow from the mark colour) and a dark scope that makes
its own tokens inside a light page (`MARKETING_INK_SCOPES`). Colours are
the fixed palette and tints of it; a test fails on any other colour.
`MarketingArt` draws lit spheres on ink from a seed. Fields take an
optional `icon`; stats take an optional `icon`.

`src/families.ts` groups the 48 components into the eight gallery pages the
floor judge sees (`?family=pricing` on the gallery). The judging
tools and the record of each round are in `lab/w-ui-floor/`
(`live-run.md`, `final-scores-r7.md`, `plan.md`).

