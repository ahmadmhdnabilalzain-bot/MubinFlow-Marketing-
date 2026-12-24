# Accessible, light foundations under rich visuals

Verified: 2026-12-14

Built and measured on our own test page (Vite, three r187, axe-core,
sharp).
Read this when a page has a 3D hero, motion or heavy imagery and must
also pass axe, work by keyboard, survive dark, high-contrast and forced
colours, honour reduced motion and data, and stay light.

## Technique in one line

Decide once, in one script, which of three pages the visitor gets
(full, reduced motion, light data), put the decision on `<html>` as
`data-motion` and `data-data`, and let CSS and the 3D loader read it.
Nothing rich is the only way to get the content.

## Evidence from the references [S39583][S39584][S39585]

Measured with Playwright and axe-core, 1440x900, decoded bytes:

| Site | Landmarks | Skip link | reduced-motion CSS | forced-colors | Weight |
|---|---|---|---|---|---|
| Siri page | header, nav, main, footer | none | 0 rules | none | 3.4 MB |
| Umbrel | header, nav, main, footer | none | 2 rules | none | 6.0 MB |
| Endless Tools | main, footer only | none | 0 rules | none | 7.1 MB |

- None of the three ships a skip link, a `forced-colors` rule or a
  `prefers-reduced-data` rule. That is the gap to beat.
- Umbrel is the one that designs a reduced path: with reduced motion
  its videos are never requested (6.0 MB to 5.0 MB). Endless Tools
  loads all 14 videos unchanged. Siri's bytes rose (3.4 MB to 3.9 MB) under
  reduced motion, as larger images replaced motion; its CSS has no rule.
- axe on the references: Siri 16 `link-name` and 2 critical ARIA
  errors, 244 `aria-*` attributes and 224 `role` on one page; Umbrel
  and Endless Tools one contrast failure each. Heavy ARIA did not buy
  a clean audit. Our demo: 17 ARIA attributes in total, 0 violations.
- All three decode 3 to 7 MB per view. Demo: 141 KB with live 3D.

## The foundation, five parts

### 1. Semantics and keyboard

- `lang="en-GB"`, one `h1`, `header`, `nav aria-label`, `main`,
  `footer`; each `section` labelled by its heading with
  `aria-labelledby` (not `aria-label` text copies).
- Skip link first in the DOM; `main` has `tabindex="-1"` so the jump
  moves focus. Test: Tab, Enter, `activeElement.id === 'main'`.
- Decorative canvas: `aria-hidden="true" tabindex="-1"`. The poster
  `img` carries the one real `alt`. Never label a canvas.
- Native controls: `details/summary` for FAQ, `select` for theme,
  `button aria-pressed` for the motion toggle, labelled inputs. ARIA
  appears only for `aria-expanded/controls` (menu), `aria-pressed`,
  `aria-invalid/describedby` (form), `role=alert/status`.
- Focus ring: `outline: 3px solid var(--focus); outline-offset: 2px`
  on `:focus-visible`. Never `outline: none` without a replacement.
- Sticky header: `html { scroll-padding-top: 88px }` so a focused
  field is never hidden under it (2.4.11) [S39580].
- Targets: every control at least 44x44 (48 for the
  main action; WCAG AA asks less, 2.5.8) [S39580]. Hero text sits on solid
  surface, never on the
  image, so contrast is provable.
- Form errors are text (`.err::before { content: "Error: " }`), tied
  with `aria-describedby`, summarised in a focusable `role=alert` box
  that receives focus on submit. Dashed border plus text, not colour.

### 2. Contrast tokens, four modes plus forced colours

One token source writes the stylesheet and a contrast report, and
the build fails on any miss.
Modes: light, dark, light-more, dark-more (`prefers-contrast: more`).
A theme `select` sets `data-theme`; CSS order is light, dark media,
dark attribute, more media (see generated file).

| Pair (min) | light | dark | light-more | dark-more |
|---|---|---|---|---|
| ink on bg (7) | 17.18 | 17.01 | 21.00 | 21.00 |
| mute on bg (7) | 8.49 | 11.02 | 16.11 | 16.83 |
| mute on surface (7) | 7.52 | 9.76 | 14.39 | 14.76 |
| accent link on bg (7) | 8.64 | 9.96 | 12.96 | 13.38 |
| accent link on surface (7) | 7.65 | 8.82 | 11.57 | 11.73 |
| button label on accent (7) | 9.02 | 9.96 | 12.96 | 13.38 |
| control border on bg (3) | 4.81 | 6.19 | 21.00 | 21.00 |
| focus ring on surface (3) | 7.65 | 10.73 | 11.57 | 18.42 |

All body-size text pairs are held to AAA 7:1 [S39580]; borders and
rings to 3:1. Forced colours (`forced-colors: active`) are measured
from computed styles: body 21:1, link 13.99:1
(light) and 19.56:1 (dark), button and borders 21:1.

`forced.css` loads last, because the `.btn` rule in `layout.css`
otherwise beat it at equal specificity. Rules that matter there:
`border: 2px solid CanvasText` on controls and cards (backgrounds
vanish), `outline: 3px solid Highlight`, `ButtonFace/ButtonText` on the
primary button. Use `currentColor` for icons; keep the canvas as is.

### 3. Reduced motion and reduced data, designed

One script decides (`src/lib/prefs.js`), an inline head script sets
the first value before paint, CSS only reads the attribute.

| State | Trigger | What the visitor gets |
|---|---|---|
| full | no signals | live 3D after LCP, reveals travel 24 px, hover lift |
| reduced | OS setting or button | still hero, 150 ms fades, no travel |
| lite | reduced-data, Save-Data, 2G | still hero, smaller images, no 3D |

- Reduced is not "off": content still announces itself with a 150 ms
  fade, which keeps the sense of order without vestibular triggers.
- OS reduced motion disables the button and says why ("Set by your
  device settings"); otherwise the button persists a choice and can
  restart the scene. Pause control satisfies 2.2.2 [S39580].
- Everything is visible with no JavaScript: reveal hiding is gated on
  `html[data-motion]`, set by script. `.reveal:focus-within` is always
  shown so a tabbed-to card never stays at opacity 0.
- `prefers-reduced-data` is experimental [S39582]; Chromium needs
  `--enable-blink-features=PrefersReducedData`. Use it in `<source
  media>` and add Save-Data and `effectiveType` in JS.
- The 3D chunk is requested only when motion and data are `full`, GL
  is not software, and after LCP. Tested: with OS reduced motion no
  `hero-3d` or `hero-live` request is ever made.
- Live switching works: `watch()` re-runs on media and connection
  change; `stop()` disposes the renderer and swaps in a fresh canvas
  (a context lost with `forceContextLoss` cannot be reused).

```js
export function heroMode(state) {
  if (state.motion !== 'full' || state.data !== 'full') return 'still';
  return webglUsable() ? 'live' : 'still';
}
```

### 4. Media: AVIF, WebP, JPEG, sizes and weight

```html
<picture>
  <source media="(prefers-reduced-data: reduce)" type="image/avif"
    srcset="/media/work-a-480.avif">
  <source type="image/avif" sizes="(min-width: 900px) 30vw, 100vw"
    data-lite-sizes="(min-width: 900px) 22vw, 60vw"
    srcset="a-480.avif 480w, a-800.avif 800w, a-1200.avif 1200w">
  <source type="image/webp" ...same sizes and widths...>
  <img src="/media/work-a-800.jpg" width="1200" height="900"
    loading="lazy" decoding="async" alt="...">
</picture>
```

- Always `width` and `height` (no layout shift); hero is the only
  `fetchpriority="high"`, with a `<link rel=preload imagesrcset
  imagesizes media>` per breakpoint; everything below is `lazy`.
- `sizes` describes the CSS slot, not the viewport: cards are
  `30vw` on desktop, so a 1440 screen fetches the 480w file.
- Save-Data: an inline script at the end of `body` swaps each
  `data-lite-sizes` into `sizes` before lazy images start. Doing it
  from the deferred module fetched 800w then 480w (double download).
- Sets built with sharp: AVIF q48 effort 5,
  WebP q72, JPEG q76 mozjpeg. Measured on grained art, work-c-800:
  AVIF 23.8 KB, JPEG 39.8 KB, WebP 50.9 KB. WebP lost to JPEG on
  noisy images; do not assume it is the middle format. Measure.
- The demo used the system font stack (zero font bytes). A client page
  takes the brand's faces, else Inter and IBM Plex Sans Arabic,
  self-hosted; a web font costs 20 to 100 KB per face.
- Posters: cut from the live scene
  (1600x1280 and 1000x1000), same camera as live, no text baked in.

### 5. Weight budget and carbon per view

Budgets (wire bytes, brotli text) are aims the audit reports:
full 200 KB, reduced 75 KB, lite 80 KB; size alone fails nothing. Carbon from
the Sustainable Web Design model v4 [S39581]: 0.300 kWh/GB (0.067 data centre,
0.072 network, 0.161 device, operational plus embodied), grid 494 gCO2e/kWh
(global default, replace with a local value if known), 75% new visitors, 25%
returning with 2% cached (our assumption).

| Scenario | HTML | CSS | JS | Images | Total KB | mg CO2e |
|---|---|---|---|---|---|---|
| full desktop (live 3D) | 2.7 | 2.1 | 110.7 | 25.4 | 140.9 | 21.3 |
| full phone | 2.7 | 2.1 | 110.7 | 45.9 | 161.4 | 24.4 |
| reduced desktop | 2.7 | 2.1 | 2.8 | 25.4 | 32.9 | 5.0 |
| reduced phone | 2.7 | 2.1 | 2.8 | 45.9 | 53.5 | 8.1 |
| lite (Save-Data) phone | 2.7 | 2.1 | 2.8 | 24.7 | 32.2 | 4.9 |
| reduced-data media query, desktop | 2.7 | 2.1 | 2.8 | 28.4 | 35.9 | 5.4 |

The 3D scene is 110 KB of the 141 KB: skipping it saves 77% of the
bytes and carbon. Formula per view:
`bytes/1e9 * 0.300 * 494 * (0.75 + 0.25 * 0.98) * 1000` mg.
For scale, the same formula on the references' decoded bytes gives
about 0.39 g (Siri), 0.69 g (Umbrel), 0.81 g (Endless Tools). That
is not a fair race: theirs are decoded sizes and richer pages. It
shows the order of magnitude only.

## Tuned values

- Breakpoint 700 px; gutter `max(16px, (100% - 1240px) / 2)`.
- Reveal: 24 px travel, 0.7 s, stagger 90 ms by `index % 3`,
  observer `rootMargin: 0 0 -8% 0`, `threshold: 0.12`.
- Reduced fade 150 ms linear. Canvas crossfade over poster 0.6 s.
- 3D pixel budget: 1.8 MP desktop, 0.9 MP phone, DPR cap 2;
  shadows 1024 on desktop only; loop pauses off screen and on hidden.
- `afterLcp()`: `largest-contentful-paint` observer, then 150 ms,
  hard timeout 2.5 s.

## Phone and reduced-motion versions

Phone: header holds brand and Menu only; theme and motion controls
live in the collapsed panel (a three-row header ate 170 px of 812).
Square poster (1:1) above 3D on phones, camera pulled back for
aspect under 1.2 so the object stays in frame. We do
not make ring or sphere heroes (5bc). Reduced: still
poster plus fades; shots `reduced-*` next to `full-*`.

## Audit result (`reports/REPORT.md`)

axe-core 4.10 tags wcag2a to wcag22aa plus best-practice: 0
violations in 14 runs (7 scenarios, desktop and phone), 49 to 50
rules passed each. One incomplete: `color-contrast` on the empty
`#msg` textarea (axe could not resolve its background). Keyboard
walk: 18 stops, all ringed, none under the header, smallest control
44 px high. The behaviour script: 14 checks pass (toggle stop and
restart, no 3D request under OS reduced motion, form errors and axe
in the error state, menu and Escape, skip link).

## Pitfalls hit

- Source order beat the forced-colours block until it moved to its
  own file loaded last.
- `forceContextLoss()` on stop made restart fail silently.
- `sizes` changed after load downloaded two files; change it before.
- Lite `sizes` of `50vw` was larger than the desktop default `30vw`;
  lite values must be smaller than the full ones.
- Preload links cannot see `prefers-reduced-data` or Save-Data, so
  the preloaded hero is fetched anyway (about 3 KB wasted).
- Playwright cannot emulate Save-Data (stub `navigator.connection`)
  or `prefers-reduced-data` without the Blink flag plus CDP
  `Emulation.setEmulatedMedia`.
- A server that caches responses in memory served a stale
  `index.html` for one audit; rebuild, then restart the server.
- Smooth-scroll libraries were left out on purpose: they fight
  `scroll-padding`, find-in-page and reduced motion.

## Not covered

Real screen-reader passes (NVDA, VoiceOver, TalkBack), a real
Windows contrast theme, real devices for frame time. axe finds about
a third of issues; say in the report that these were not run.

## Sources

[S39580] WCAG 2.2. [S39581] Sustainable Web Design v4. [S39582] MDN
prefers-reduced-data. [S39583][S39584][S39585] measured references.
