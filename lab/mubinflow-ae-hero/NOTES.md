# mubinflow.ae hero lab, round two

Standalone Vite project. `npm i && npm run build && npm run preview`.
Routes `/en/` and `/ar/` (real RTL, Gulf MSA, Western digits).

## What it is
- A ring of eight products around a shared core, travelled by scroll.
  Live: Marketing ("Start"), Insurance Brokers ("Book a demo").
  Soon: Projects, Legal, F&B, Events, Facilities, Factories.
- LEDGER 4is: soon products keep a ghost object and a name with a
  "Coming soon" chip. No text, CTA, link, click, hover or chapter;
  one wide pass on the tour, names only.
- three.js (lazy chunk), Lenis plus own scroll mapping. No GSAP.
- PBR gold (metalness 1, roughness 0.24), RoomEnvironment, bloom,
  mirrored floor, grid fading into fog, arc camera path.
- Poster is a rendered WebP of the scene (4 variants), fetched only
  when the canvas is not coming (reduced motion, weak GPU, failure,
  no JS). `?mode=3d` forces 3D on software GL, `?mode=poster` forces
  the poster, `?q=low|mid|high` sets quality.
- Desktop reserves a text column; the scene never sits under type.
  Phones: copy and both CTAs first, scene beneath.

## Numbers (phone profile, 4x CPU, Slow 4G, software GL)
| page | LCP | CLS | weight at load |
|---|---|---|---|
| en default | 1028 ms (h1) | 0 | 86 KB |
| en 3d | 864 ms (h1) | 0 | 670 KB |
| ar default | 1184 ms (p.lead) | 0 | 139 KB |
| ar 3d | 1532 ms (p.lead) | 0.0008 | 712 KB |

Overflow check (`shots/overflow.txt`): 52 PASS, 0 FAIL, at 320, 375,
414, 768, 1024, 1280, 1440, 1920 in both languages (hero, chapter,
end of page, poster): `scrollWidth <= innerWidth`.
Lines: all within 80 characters. Arabic hygiene CLEAN; dialect
markers: avoid 0, no blocking marker.

## Shots
`shots/`: hero and chapter stills at 8 widths x 2 languages, poster
fallbacks, `tour-1440`, `tour-375`, `tour-ar-375` (10 s each).

## Weak points (honest)
- Software GL only: no hardware frame rate measured.
- Reference comparison not done. `tools/capture.mjs` needs `tsx`
  (absent); my own capture only reached preloaders on lusion and
  obys under software GL. Minimum-bar checklist self-check: items
  10 (three real product screens), 16 and 17 (distinct hover states,
  a product-showing interaction) are not met; 7 and 8 partly; 11 is
  met only by showing no invented proof.
- The access form sends nothing (preview note only).
- Arabic is unreviewed by a native editor.
- Insurance line is inferred from the platform repo's broker-funnel
  code (motor, home, health, corporate; commission, documents,
  claims); needs owner confirmation.
- No hreflang, sitemap or analytics.
