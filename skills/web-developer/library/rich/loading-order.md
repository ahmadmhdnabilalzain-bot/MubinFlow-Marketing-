# Rich sites: loading order, splitting, posters and priority

Use before building any page with a 3D scene, a scroll scene, a video hero or
heavy motion, and when such a page has a slow LCP. It extends [scroll and frame
budgets](../../frameworks/scroll-and-frame-budgets.md) (the budget and the
ladder) and [scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md) (the
rungs); it does not repeat them.

Decision rule: the page is useful and painted before any scene code is
requested. HTML, poster, headline, fonts and the button wiring come
first; scene code starts on idle after the load event; heavy assets
start on need. A byte requested before the poster painted must justify
itself against the poster.

Verified: 2026-12-13. Built and run here: every pattern below was a
small page opened with Playwright and Chromium (software WebGL, no
GPU; phone-width viewport, device scale factor 1), with 4x CPU
slowdown and a 200 KB/s, 150 ms link where a number says "throttled".
Absolute frame times from software WebGL say nothing about a phone;
the order of requests and the ratios do.

## 1. The load order (default)

1. HTML with the headline, the price line and the call to action as
   text. 2. Poster, as an `<img>` in the HTML. 3. The one font file the
   headline needs. 4. A 1 KB module that picks the tier. 5. On idle
   after `load`: scene code, then scene assets, then secondary media.

Depart when the scene is the product (a configurator): the first
screen is still poster plus controls as HTML; the scene code starts at
`load`, not idle, because a visitor will tap within seconds. Trap: a
`<script type="module">` that imports the scene at the top of the
page; the scene bytes then compete with the poster. [S807]

Built: request order on the throttled run: document, poster, font and
tier module at 180 ms; scene code at 510 ms, after `load`; three.js at
680 ms. The poster was never queued behind scene bytes.

## 2. What "LCP" is on a full-bleed hero

The LCP definition excludes elements that cover the full viewport
(taken as background) and images of low entropy (taken as
placeholders). [S847] A hero poster that fills the screen is
therefore often not the LCP element: the headline text is.

Built: the 1600 by 900 poster at phone width reported the `H1` as the
LCP in most runs (316 to 344 ms); on a few runs the image was reported
(496 to 564 ms). Do not promise a poster time to a client; read
`PerformanceObserver` for `largest-contentful-paint` and name the
element reported.

Decision rule: split LCP into time to first byte (about 40 percent),
resource load delay (under 10), resource load duration (about 40) and
element render delay (under 10) and fix the largest part first. [S800]
Default: make the headline paint early (section 6 of
[fonts](fonts-arabic-english.md)) and keep the poster small.
Depart when the report shows the image: then section 3 applies.
Trap: tuning a poster for LCP when the browser is timing the headline.

## 3. Priority hints and preload

Rules (each built):

- The LCP image in the HTML gets `fetchpriority="high"`; never
  `loading="lazy"`. [S801][S808] Lazy-loading the hero is the common
  fault: [S809].
- `rel="preload"` is for a resource the HTML does not name (a CSS
  background, a font, a module). Preload the poster only if it is set
  from CSS or script. [S800][S807]
- One or two `high` resources per page. A hint on everything ranks
  nothing. [S801]
- Priority hints do not make bytes smaller: on one image over a
  throttled link, `eager` and `high` gave the same time; the hint
  helps when other requests compete. [S801]

Built (throttled, one 59 KB JPEG inserted by script, 3 runs each):
`eager` was fetched at priority Low and LCP was 872 ms; `high` was
fetched at High, 876 ms; `loading="lazy"` was Low, 1180 to 1196 ms,
about 310 ms later; `preload` with `high` was High, 872 to 876 ms.
Read the priority in DevTools or with the protocol's
`Network.requestWillBeSent` `initialPriority`.

Depart when the page has several hero candidates (a carousel): give
the first `high`, the rest `low`. Trap: `fetchpriority` on a CSS
background does nothing; it is an attribute of `img`, `link`, `script`
and `fetch`. [S819]

## 4. Splitting a scene from the page

Pattern (built, three.js; `scene.js` holds all scene code):

```js
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
addEventListener('load', () => idle(async () => {
  const { startScene } = await import('./scene.js');
  startScene(canvas, { dpr: tier === 'scene' ? 2 : 1 });
}, { timeout: 2000 }));
```

The `timeout` keeps a busy page from deferring the scene for ever.

React and R3F (built with React 19.3, R3F 9.8, esbuild splitting):

```jsx
const Scene = lazy(() => import('./Scene.jsx')); // its own chunk
// mount when the hero is near the screen and the tier allows it
new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true),
  { rootMargin: '200px' });
{seen && <Suspense fallback={null}><Scene /></Suspense>}
```

Built result: server HTML 239 bytes for the shell (poster and
headline, no canvas); client shell 65 KB gzip; scene chunk 249 KB gzip
(three.js and R3F), requested 35 ms after the shell script when the hero
was visible; hydration logged no errors. R3F 9.8.2 with three 0.187 logs a
deprecation warning for `THREE.Clock`; it is the library's, not the
page's. Re-test when versions move.

Decision rule: one scene per chunk; the shell never imports three.js,
drei or a model loader. Depart: a page that is only a scene (a
configurator route) may import it at the top of that route. Trap: a
barrel import (`import * from 'drei'`) that pulls the whole library
into the shell; check the bundle report before launch. [S822]

## 5. The module waterfall (three.js 0.187)

In version 0.187 (not in 0.170) `three.module.js` imports `three.core.js`.
Loaded unbundled the second file is found only after the first has been fetched
and parsed. Built, throttled: `three.module.js` at 679 ms, `three.core.js` at
4149 ms; the scene went live at 12.8 s. A `modulepreload` for `three.core.js` in
the document head started it at 197 ms and the scene went live at 12.3 s, but it
fought the poster for the link (the poster was reported at 564 ms, against 504
ms with no preload). Injecting the preload links at idle, after `load`, gave no
waterfall and no fight (live at 12.5 s).

Default: bundle the scene (one chunk) and let the bundler order it.
Unbundled: inject `modulepreload` for every module of the scene at
idle:

```js
for (const u of ['/nm/three/build/three.core.js',
  '/nm/three/build/three.module.js', 'scene.js']) {
  const l = document.createElement('link');
  l.rel = 'modulepreload'; l.href = u; document.head.append(l);
}
```

Trap: a static `modulepreload` of a megabyte of scene code in the
head; it takes link from the poster.

## 6. Posters and placeholders

Measured on the same 1600 by 900 gradient poster: JPEG quality 82,
59.4 KB; WebP quality 70, 18.3 KB; AVIF quality 55, 13.7 KB; an 800 px
WebP, 8.2 KB. Rules:

1. Serve AVIF with a WebP fallback in `<picture>`; JPEG last. Cap
   the poster at 90 KB for phone width. The existing weight is in
   [performance budget](../../frameworks/performance-budget.md).
2. Render the poster from frame zero of the scene (same camera, same
   light), so the swap to the live canvas does not jump. Cross-fade
   with opacity only; with reduced motion, no fade.
3. Set `width` and `height` on the `img` so no layout shift follows.
4. A canvas starts `hidden` with a fixed size in CSS; the live scene
   replaces the poster only after the first frame time is measured
   under 33 ms (see [field measurement](field-measurement.md)).
5. Keep the poster in the DOM under the canvas. If the context is
   lost, remove the canvas and the poster is already there.

Depart when the brand wants a video poster: the first frame is still an
image. Trap: a blurred, very smooth poster compressed hard enough to
be classed low entropy, so it is never the LCP element and nothing
measures it. [S847]

## 7. The video tier

Built: tier `loop` created a `<video>` after `load` with a WebM source first and
MP4 second, `muted`, `loop`, `playsinline`, `autoplay`; it was requested at 495
ms with LCP at 292 ms, and played. Muted autoplay is always allowed in Chrome.
[S845] A 4 s, 960 by 540 test clip was 240 KB as H.264 (CRF 32) and 467 KB as
VP9 at CRF 40 with a zero bitrate cap; the codec ranking depends on the footage,
so encode both and ship what is smaller at equal quality. The 1.5 MB starting
point (not a ceiling) is in
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md); the encode
settings are in the FFmpeg pack. Replacing an animated image with video is the
usual large saving. [S844]

Trap: `preload="auto"` on a below-the-fold video; use `preload="none"`
and set the source on approach.

## 8. Below the fold

- `content-visibility: auto` with `contain-intrinsic-size` on long
  sections skips their rendering until near the screen. [S843] Do not
  put it on a section that holds the LCP element or an anchor target
  a link jumps to.
- One WebGL context alive at a time on a phone. Dispose the first
  scene (geometries, materials, textures, renderer) before the second
  starts. [S824]
- Images below the fold: `loading="lazy"` and `decoding="async"`.
  [S808]

## 9. Choosing the rung at load

Decide by capability, cheapest test first, and never by user agent
alone. Built (`tier.js`, about 20 lines):

```js
export function pickTier(w = window, nav = navigator) {
  const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!nav.connection?.saveData;          // [S820]
  if (reduce || saveData) return 'poster';              // [S817]
  const mem = nav.deviceMemory ?? 4;                    // [S821]
  const cores = nav.hardwareConcurrency ?? 4;
  if (mem < 4 || cores < 4) return 'reduced';
  return 'scene';
}
```

`saveData` and `deviceMemory` exist in Chromium browsers only [S820][S821];
an absent value means unknown, so the defaults above assume a mid device and the
frame probe corrects the guess. Do not probe WebGL with a throwaway
context: create the canvas context once, test it, and hand the same
context to the renderer (`new WebGLRenderer({ canvas, context })`). If
it is null, go to the loop rung before any scene code is requested.

Built, four runs: reduced motion on gave the poster rung and no scene request;
data saver on gave the poster rung and no scene request; WebGL disabled gave the
loop rung and no three.js request; a normal run gave the scene. A version that
tried the context inside the scene module, and one that injected module preloads
before the probe, each requested three.js on a device with no WebGL; the order
"probe, then preload, then import" did not.

## Fits and does not fit

None of these is a default for every site. Say why the chosen one fits
this brief and why the near alternatives do not.

- **Poster, scene on idle** (sections 1 and 4): fits a brand or menu
  page where the first view sells. Does not fit a configurator route,
  where the scene starts at `load`.
- **Bundled scene chunk** against **injected module preloads**
  (section 5): bundle when you control the build; inject preloads only
  for unbundled hosting (a CMS page with a script tag). A static preload
  fits neither.
- **Loop video rung** against **poster only** (section 7): the loop
  fits paid-social and in-app traffic that sees motion; the poster alone
  fits reduced motion and data saver.
- **`content-visibility`** (section 8): fits long story pages; does not
  fit short pages or the first view.

## Failure modes

- A scene import in the first script; scene bytes ahead of the poster.
- `loading="lazy"` on the hero (about 310 ms later in the test).
- A static preload for a megabyte module.
- Judging by the localhost run: on a fast link nothing queues.
- Reading LCP from Lighthouse alone; read the field element.
- Barrel imports that move the whole library into the shell.

## Related

[Scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md),
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md),
[performance budget](../../frameworks/performance-budget.md),
[media and fonts](../../frameworks/media-and-fonts.md),
[video-led pages](../../frameworks/video-led-pages.md),
[rich-site fonts](fonts-arabic-english.md),
[threads and budgets](threads-and-budgets.md).
