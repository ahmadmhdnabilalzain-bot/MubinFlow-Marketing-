# 05 Decisions: home hero (first cut)

Scope: the home hero only, English and Arabic, built on the imported site
(`site-mubinflow-ae/`). Nothing below the hero is redesigned yet; the old
module grid, "Made to fit", payslip and FAQ sections still carry the old
HR positioning and are replaced in the full build.

## What the hero is

Route B, a stack: six product blocks standing on a slab marked "One
platform". The two live products are ink blocks with a highlighter "Live"
chip; the four coming-soon products are dashed outlines with a plain
"Coming soon" chip. A visitor sees every product at once at 1440 and 375
wide (checked by an end-to-end test). Route A (a ruled register) stays the
fallback if the cold review fails the diagram.

## Decisions and why

| Decision | Why |
|---|---|
| Palette and logo untouched; dashed line is ink at 40% | 4if. The only new token is `--dash`, a tint of ink |
| Highlighter only on one headline phrase and the live chips | The palette's single accent is kept scarce so it still means "this" |
| Cards tell the kind of click in advance (4il) | The action text names the place (Book a demo, Request early access, Open MubinFlow Marketing); the arrow differs (down to the form, up and out of the site); live cards add a caption in words; coming-soon cards keep it for screen readers |
| Marketing card goes to `MARKETING_URL` (placeholder), `rel=noopener` | 4il: the one exception |
| Other cards link to `/?product=<id>#contact` (`/ar/` in Arabic) | The form reads the query and selects the product; without scripts the link still reaches the form, unselected |
| Contact function carries a `product` field | Optional; empty or one of five ids; anything else (including marketing) is refused. The sender e-mail shows it. Unit tests cover it |
| Coming-soon requests say early access, no date | 4ij, 4il. A note appears in the form for those products |
| Copywriter lines used as given, Insurance line cut to the offered one | The earlier line listed payroll and finance, which 4ii forbids as a headline idea |
| Hero lede hidden below 640 px | Needed so all six products fit the first phone screen; the chips and descriptions carry the message |
| Rise motion is transform only (no opacity) | A fading text block failed the contrast check while animating |
| The imported "no statement about stage" rule scoped | Sector status words are the point now; exempted only in `stack`, `sectors` and the early-access note |

## Owner calls (nothing here needed the owner for wording or design)

- The marketing site address (placeholder).
- The "smartest agency in the UAE" claim: no evidence, not used.
- Arabic for "defects liability period" (`فترة مسؤولية العيوب`) needs the
  Arabic editor against Gulf contract usage; the marketing line's
  `منصات التواصل` for "social" is the least certain Arabic.

## Truth rules kept

No client named, no figures, no certification claims, no dates or prices for
coming-soon products. Arabic lines pass text-hygiene and dialect-markers.

## Known gaps for the cold review

- At 1024 wide the stack sits below the fold (single column until 1180).
- Arabic copy has not been through the Arabic editor or gulf-reader.
- `check:dead` fails here (needs the platform repo's `packages/`); every
  other site check passes (typecheck, lint, unit, build, 58 e2e).
- Phone speed (local, 4x CPU, slow 4G profile, median of 3): EN LCP 1.44 s,
  TBT 15 ms, CLS 0; AR LCP 1.97 s, TBT 0 ms, CLS 0. The before numbers
  were measured on the live site, the after numbers on a local server
  without compression, so size and LCP are not like for like.
