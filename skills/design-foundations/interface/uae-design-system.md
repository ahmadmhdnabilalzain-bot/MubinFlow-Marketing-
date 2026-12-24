# UAE Design System: fonts, tokens, grid, rules

Verified: 2026-12-14

Read when the client is a federal government entity or works with one,
when a brief says "follow the UAE Design System", or when a UAE
public-sector look is the reference. It is TDRA's system for federal
government websites; a private client is not bound by it, so use it as
a reference, not as a rule [judgment]. Dirham, dates and phones are in
the `uae-market` pack: [dirham sign](../../uae-market/dirham-sign.md),
[dates, phones, print](../../uae-market/dates-phones-print.md).

## Fonts [S31005]

- English body: Roboto (7 sizes, 5 weights stated; see "Roboto
  weights" below). English headings and titles: Inter (7 sizes, 4
  weights).
- Arabic body: Noto Kufi Arabic (7 sizes, 6 weights). Arabic headings
  and titles: Alexandria (7 sizes, 4 weights).
- These faces are for a government client bound to this system only.
  Otherwise Arabic stays IBM Plex Sans Arabic unless the client's brand
  font says other.
- Served from Google Fonts as compressed WOFF2, split by character
  set (Latin, Latin Extended, Arabic), so a page downloads only the
  subsets and weights it uses [S31005].
- Fallback is mandatory: `font-family: "Roboto", ui-sans-serif,
  system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
  sans-serif;` and, for RTL, `body[dir="rtl"] { font-family:
  "Noto Kufi Arabic", ui-sans-serif, sans-serif; }` [S31005].
- Token names in the stylesheet: `--font-roboto`, `--font-inter`,
  `--font-notokufi`, `--font-alexandria`; `--font-sans` is Roboto
  [S31015].

### Roboto weights [S40801][S40802]

- The typography page says Roboto has "7 sizes, 5 weights" and lists
  the content weights `font-light` 300, `font-normal` 400,
  `font-medium` 500, `font-semibold` 600, `font-bold` 700.
- The same page says "Roboto is not loaded in a 600 weight, so use
  `font-medium` or `font-bold` instead on English content". So the
  weights an English page can rely on are 300, 400, 500 and 700; 400
  is regular. Semibold 600 is for larger Arabic text only.
- Source conflict, unresolved: the page counts five Roboto weights
  but names four as loaded. The stylesheet declares Roboto as one
  variable face, `font-weight:100 900`, served by Google Fonts. Plan
  for 300, 400, 500, 700 and test any other weight before use.
- Heading weights (200, 600, 700, 800) belong to Inter, not Roboto.

## Type scale [S31005]

Headings, Minor Third (x 1.2) from 16 px, rounded:

| Class | Size | Line height |
|---|---|---|
| text-display (H1 Display) | 58 px | 1.2 |
| text-h1 | 48 px | 1.2 |
| text-h2 | 40 px | 1.2 |
| text-h3 | 34 px | 1.25 |
| text-h4 | 28 px | 1.3 |
| text-h5 | 24 px | 1.3 |
| text-h6 | 20 px | 1.3 |

Content: 3xl 30 px (1.35), 2xl 24 (1.35), xl 20 (1.35), lg 18 (1.5),
base 16 (1.5), sm 14 (1.4), xs 12 (1.4). Twelve sizes in all; 16 px
is the minimum for body unless the context needs less [S31005].

- H1 Display: extra light only, banners or elements at least 60% of
  the viewport high [S31005].
- One-step decrease rule for headings: below 1024 px, an H1 is set at
  text-h3; below 1280 px at text-h2; otherwise text-h1 [S31005].
- Weights: three as a pattern, five at most per page; load only the
  weights used. H1 to H3 extra bold (800), H4 and H5 bold (700), H6
  semibold (600), Display extra light (200), body regular (400)
  [S31005]. Heavy for headings, regular and medium for long text.

## Colour tokens [S31007][S31015]

- Core palette (approved for all federal entities by the UAE Cabinet
  Office): ministries must use it unchanged; authorities should, and
  may change the primary colour to their brand colour [S31007].
- Defaults: `color-primary` is aegold, `color-secondary` is camel;
  support colours camel and desert; neutral is aeblack [S31007]
  [S31015]. Values are OKLCH, for example aegold-600
  `oklch(56.32% .0956 83.8)`, camel-600 `oklch(57.37% .1435 54.15)`,
  desert-600 `oklch(58.33% .198 36)` [S31015].
- Custom palette: add the colour as a new swatch from 50 to 950,
  never replace an existing one; check levels 600 and 50 reach 4.5:1;
  set tokens in the `@theme` block (Tailwind CSS v4) [S31007].
- Contrast: WCAG 2.2 level AA is required, AAA is not. Normal text
  4.5:1; large text (24 px, or 18.66 px bold) 3:1; icons, input
  borders and focus indicators 3:1 [S31012][S31013].

## Component colour and tint rules [S40800]

- Component fill: the brand AE Gold `#B68A35` is not a component
  background. The page: "the brand colour is not to be used as the
  background colour for components. Instead, the primary colour for
  components must be `#90702a`". White text on `#B68A35` fails 4.5:1.
- Tint pairs the page shows (all pass 4.5:1): `text-aeblack-800` on
  `bg-whitely-50`; `text-aeblack-50` on `bg-aeblack-900`;
  `text-whitely-50` on `bg-primary-600`; `text-primary-600` on the
  light tint `bg-primary-50`. Black (AE Black) is the preferred text.
- Button fills: variants `primary` and `secondary` take the brand
  swatches and can be rebranded; `danger`, `neutral-min` and
  `neutral-max` are fixed colours and cannot be branded. Appearances:
  `solid`, `outline`, `soft`, `link`. One primary (high emphasis)
  button per screen [S40802].
- Gradient: stay in one tonality, between shades 950 and 50. Subtle
  `from-primary-600 to-primary-400`; light `from-primary-200
  to-primary-50`; dark `from-primary-800 to-primary-500`. Cross
  palette is allowed if contrast holds (white to UAE Gold); never UAE
  Green to UAE Gold. Check contrast with a tool before use.
- Background pattern tint: none on the home page, except a section
  before the footer; inner pages only when pattern-to-content contrast
  is above 4.5. Prudent tint: 8% darker than the section ground; on
  white `#FFFFFF`, not darker than `#EBEBEB`.
- Not found on the colour page: a tint value for each component's
  soft or disabled state. Read them from the component's own page or
  the stylesheet before quoting one; do not invent a hex.

## Layout, breakpoints, grid [S31006]

- Breakpoints, minimum widths: xs 480, sm 640, md 768, lg 1024,
  xl 1280, 2xl 1536 px (xs is added by the system; the rest are
  Tailwind defaults). Mobile first; start at 320 px.
- Container `aegov-container`: fluid, centred, maximum 1536 px with
  an inner width of 1488 px. Side padding: 12 px below 640; 20 px at
  sm; 14 px at md; 24 px at lg, xl and 2xl. Never wrap the whole site
  in one container; give each full-width section its own.
- Grid: sixths by default (1/6 = 16.667%), also quarters and thirds;
  twelve columns only where a sidebar needs it. Gutter 24 px (gap-6)
  on large screens, about 16 px (gap-4) on small ones.
- Full-width content is not for corporate sites: on screens of
  2,500 px or more, lines run too long; allowed for campaign sites
  and microsites with responsive type [S31006].

## What a reviewer checks [S31013]

The assessment of a build looks at four things: quality of code;
thought on user experience; accessibility compliance (WCAG 2.2 AA,
keyboard and screen readers in Arabic and English); content
readiness (final, accurate, plain language, both languages, no
placeholder text at launch) [S31013].

- Not found: a "review indicator" component or token. Searched the
  sitemap's 81 pages (components, patterns, blocks, guides) and the
  guidelines on 2026-12-14; the word does not appear. If a client
  names one, ask for its source; do not invent a spec.
- Footers: the federal footer carries a fixed, mandatory government
  contact block (Tawasul) on every government site; the entity adds
  its own number and email beside it [S31016].
- Content rules the system sets: British spelling (Oxford), "we" for
  the entity and "you" for the user, sentence case not capitals,
  Arabic in Modern Standard Arabic written, not translated, both
  languages published together [S31011].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
