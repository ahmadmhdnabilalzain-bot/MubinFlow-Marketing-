# First frame, loaders, gates and layers

Use when a page has a heavy scene, a loader, an enter button, a consent card or
a pop-up, so the first screen a visitor sees is decided on purpose. It extends
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md) and
[scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md); it
does not repeat their fallback ladder.

Verified: 2026-12-13. Evidence: the 41-site teardown in
`docs/benchmarks/web-award-sites/` [S724], findings 5 and 7.

What the teardown showed: 15 of 35 first screens had a consent card,
pop-up or region question on top, and at least 7 sat on a loader or an
enter gate. One loader never moved (a counter stuck at 00 per cent in
our run); one reached 100 and stayed. [S724]

## 1. Decide what the first screen is

- **Rule**: the first screen is always one of three things: the
  finished hero, the poster of the hero, or a gate with a reason. Never
  an empty frame with a counter.
- **Default**: poster first (a real image of the hero, the largest
  element, loaded with priority), scene on demand behind it, the
  reservation or enquiry button already usable. Done when the poster is
  the LCP and the page works with script off.
- **Depart when**: the idea is the entrance (a world you walk into) and
  the client signs the gate in the brief; then use rule 2.
- **Trap**: a gate that hides a 40 MB download behind a branded counter.
  Hiding weight is not removing it (see
  [weight ledger](weight-ledger-from-teardowns.md)).

## 2. A gate must earn its place

- **Rule**: a gate (an "Enter" button) is allowed for two reasons only:
  sound must start on a user gesture, or the scene cannot be shown
  without a large download the visitor should choose. Otherwise no gate.
- **Default** when allowed: the button is a real `<button>` in the first
  HTML, a skip link comes first, the visitor can press Enter, the gate
  names what it unlocks ("Enter with sound / Without sound"), and a
  timeout of 8 seconds on a slow link shows the poster page instead.
  [judgment]
- **Trap**: one site in the teardown shows a counter that stays at 100
  per cent and a second never leaves 00. A counter that is not tied to
  real loading is a lie; use rule 3.

## 3. Progress that is real

Count what the loader reports, not a timer. Pattern, built and run
(three.js 0.170, Chromium 1.63, software graphics): three textures gave
steps 1/3, 2/3, 3/3, the bar reached 100 and the promise resolved.

```js
export function realProgress(manager, el) {
  manager.onProgress = (_u, done, total) => {
    el.value = Math.round((done / total) * 100);
    el.textContent = el.value + '%';
  };
  return new Promise((res) => { manager.onLoad = res; });
}
```

- **Default**: pass one `LoadingManager` to every loader of the first
  scene only; later scenes load after the first frame.
- **Depart when**: the first scene is a single file; then show a
  determinate bar from the response length, or no bar.
- **Trap**: the manager counts files, not bytes, so one 14 MB glb and
  five 1 KB files give a lopsided bar. Weight the steps or load the big
  file first.

## 4. Poster first, scene on demand

Pattern, built and run: with the poster in the HTML, the scene module
loads only after idle time, the poster fades when the first frame
exists, and with `prefers-reduced-motion: reduce` or no WebGL2 the
poster stays and no canvas is made (0 canvases in the reduced run).
The idle call carries a timeout, as the documentation advises [S710];
the reduced-motion query is widely available [S711].

```js
export async function mountScene(host, load) {
  const poster = host.querySelector('[data-poster]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (reduced || !gl) return 'poster';
  await new Promise((r) => ('requestIdleCallback' in window
    ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)));
  const scene = await load();
  const first = await scene.start(host);
  poster.style.opacity = '0';
  poster.addEventListener('transitionend', () => poster.remove());
  return first;
}
```

- **Rule**: the poster is exported from the same camera and light as the
  scene's first frame, so the swap does not jump.
- **Trap**: removing the poster on `load` instead of on the first
  rendered frame shows a blank canvas.

## 5. Measure the scene, not only the page

LCP does not count a canvas [S717]; two canvas-led sites in the teardown
had no LCP and a third reported 0.36 s with its scene still loading.
[S724] Add a mark after the first rendered frame and read it in the
field with a `PerformanceObserver` for `mark` entries. Built and run:
the mark exists after two animation frames.

```js
export function markFirstFrame(name = 'scene-first-frame') {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    performance.mark(name);
  }));
  return () => performance.getEntriesByName(name)[0]?.startTime ?? -1;
}
```

Done when the report lists LCP (poster) and the scene mark side by side,
and the mark is inside the budget the client signed.

## 6. Layers that cover the hero

- **Rule**: one layer at a time, and none that covers the call to
  action. Consent is a bottom bar of at most 20 per cent of the
  viewport; a newsletter pop-up waits until the second page or a scroll
  of 50 per cent; a region question is a line in the header, not a
  modal.
- **Check, built and run**: a fixed bottom bar with `max-height: 20vh`
  took 5 per cent of a 1440 by 900 window and 6 per cent of a 390 by 844
  one, and the hero button stayed reachable (`elementFromPoint` hit it).
- **Depart when**: law or the consent tool requires a modal; then make Reject as
  easy as Accept
  ([consent design](../../frameworks/consent-and-trust-design.md)) and keep the
  hero poster visible behind.
- **Trap**: a layer that arrives late and pushes the hero. Six sites in
  the teardown shifted more than 0.1 in the lab. Reserve the space.

## 7. Stop drawing what nobody sees

Render only while the host is in view and the tab is visible. Built and
run: the loop drew 40 frames a second in view and 0 once the host was
moved off-screen. Uses `IntersectionObserver` [S709] and
`visibilitychange` [S708].

```js
export function whileVisible(el, frame) {
  let seen = true; let on = true; let id = 0;
  const loop = (t) => { frame(t); id = requestAnimationFrame(loop); };
  const sync = () => {
    const want = seen && !document.hidden;
    if (want && !on) { id = requestAnimationFrame(loop); on = true; }
    if (!want && on) { cancelAnimationFrame(id); on = false; }
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); })
    .observe(el);
  document.addEventListener('visibilitychange', sync);
  id = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(id); on = false; };
}
```

## 8. Pixel ratio follows the frame time

Cap the ratio at 2, and step it by 0.25 down when the average of 30
frames is slower than 24 ms, up when faster than 14 ms, never below
0.75. Built and run with a fake renderer: 15 slow frames moved 2 to
1.25 in three steps, and 30 fast frames moved it back to 2. [judgment]

```js
export function dprGovernor(renderer, { min = 0.75, max = 2, hi = 24,
  lo = 14, window: n = 30 } = {}) {
  let sum = 0; let count = 0; let dpr = Math.min(devicePixelRatio, max);
  renderer.setPixelRatio(dpr);
  return (dt) => {
    sum += dt; count += 1;
    if (count < n) return dpr;
    const avg = sum / count; sum = 0; count = 0;
    if (avg > hi && dpr > min) dpr = Math.max(min, dpr - 0.25);
    else if (avg < lo && dpr < max) dpr = Math.min(max, dpr + 0.25);
    renderer.setPixelRatio(dpr);
    return dpr;
  };
}
```

- **Trap**: changing the ratio every few frames flickers. A window of
  30 frames and a gap between 14 and 24 ms keep it steady.

## 9. One damped scroll value for every scene

Read the scroll position once, damp it, and give the same number to the
camera, the shaders and the DOM. Built and run: after a jump to the
bottom the value settled at 1 and drove the object's rotation. This is
the open equivalent of a scrubbed timeline [S714] and works with the
native scroll or with Lenis' own loop [S707].

```js
export function scrollValue(read, k = 0.08) {
  const s = { target: 0, value: 0 };
  const tick = () => {
    s.target = read();
    s.value += (s.target - s.value) * k;
    if (Math.abs(s.target - s.value) < 1e-4) s.value = s.target;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return s;
}
```

- **Default**: `k` of 0.08 at 60 frames a second feels like a one-second
  catch-up. Scale `k` by the frame time on 120 Hz screens. [judgment]
- **Trap**: two smoothers (Lenis and this) stacked; the page lags. Use
  one: with Lenis, set `k` to 1.

## Right to left and Arabic

The gate, the poster and the layers mirror: the button sits at the inline end,
the counter uses Arabic-Indic digits only if the brand type has them, and the
consent bar keeps Reject beside Accept in the reading order. The test page for
these patterns was run with `dir="rtl"` and Arabic text. See
[scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md).

## Code that was run

All patterns here were built on a scratch page (three.js 0.170, a local
server, Playwright 1.63 with Chromium, software graphics, screenshots at
device pixel ratio 1) and checked: the scene drew (a torus knot on a
right-to-left Arabic page), console clean apart from the graphics
driver's own performance notes, frame time by `requestAnimationFrame`
averaging 16.7 ms with a 95th percentile of 16.8 ms on a 960 by 540
page, poster shown with reduced motion, scroll value reaching 1, frames
stopping off-screen. [S724]

## Fits and does not fit

Poster-first fits any page with a heavy scene and a booking or enquiry action;
it does not fit an entrance-is-the-idea world that the client signed with a gate
(use section 2). A gate fits sound-led or very large scenes; it does not fit a
menu or a clinic. The governor and pause fit live scenes; they do nothing for a
video-only page. Say why this fits the brief and why the near alternative (gate,
no gate, video loop) does not.

## Choosing

- **Poster first, or a gate**: poster first for every page with a heavy
  scene and an enquiry or booking action. A gate only when sound must
  start on a gesture or the download is large enough that the visitor
  should choose it; the client signs it in the brief.
- **Skip the loader, or show progress**: skip it unless the scene cannot
  appear sooner; a loader shows real progress or nothing.
- **Pause the scene off screen, or let it run**: pause; nobody sees it.
- **Does not fit**: a menu or clinic page, where a gate costs
  enquiries.
- **Trap**: a branded counter that hides a 40 MB download.
