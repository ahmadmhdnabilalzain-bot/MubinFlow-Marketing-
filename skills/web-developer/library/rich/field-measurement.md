# Rich sites: measuring frame rate and interaction delay in the field

Use when a 3D or motion-heavy page goes live, when the lab says one thing and
visitors another, or when a client asks "is it fast for real people". It extends
[performance budget](../../frameworks/performance-budget.md) (the thresholds and
the lab-against-field rule) and [scroll and frame
budgets](../../frameworks/scroll-and-frame-budgets.md) (reading a trace); it
adds what a page with a canvas needs on top.

After delivery we keep no watch (4rz): the readings here are for our own
site; on a client's they reach the client's analytics and are theirs.

Decision rule: a rich page ships with a field beacon that reports, per
visit, the three Core Web Vitals with their blame, the long frames, the
frame rate while the scene ran, and which rung of the ladder the
visitor got. A launch is judged on the 75th percentile per rung, not on
an average and not on the lab. Without a beacon the site was not
measured, whatever the lab score.

Verified: 2026-12-13. Built and run here: the beacon below, a collector
that appends each beacon to a file, Playwright and Chromium, web-vitals
6.2.3 (Apache-2.0), Lighthouse 13.8.0 (Apache-2.0). Nothing here
touched a real visitor; the pages were local test pages.

## 1. The beacon

```js
import { onLCP, onINP, onCLS }
  from '/nm/web-vitals/dist/web-vitals.attribution.js';
const out = { rung: document.documentElement.dataset.tier, m: {},
  loaf: [], taps: [] };
const keep = (m) => { const a = m.attribution || {};
  out.m[m.name] = { v: Math.round(m.value * 1000) / 1000, r: m.rating,
    el: a.interactionTarget || a.target || a.largestShiftTarget,
    in: a.inputDelay | 0, proc: a.processingDuration | 0,
    pres: a.presentationDelay | 0 }; };
onLCP(keep); onINP(keep, { reportAllChanges: true }); onCLS(keep);
```

The attribution build names the element and splits an interaction into
input delay, processing and presentation delay. [S811][S802] Use
`reportAllChanges` for INP so a visit that ends early still reports.

Long frames, where supported (Chromium 123 and later): [S810]

```js
try { new PerformanceObserver((l) => l.getEntries().forEach((e) => {
  if (out.loaf.length < 5) out.loaf.push({ d: e.duration | 0,
    s: e.scripts.map((x) => x.sourceURL.split('/').pop() + ':' +
      x.invokerType + ':' + (x.duration | 0)).slice(0, 3) });
})).observe({ type: 'long-animation-frame', buffered: true });
} catch { /* not supported: skip */ }
```

Frame rate while the scene runs: count `requestAnimationFrame` calls
over up to 20 s of a visible page, and count gaps over 50 ms.

```js
let n = 0, t0 = 0, slow = 0, last = 0;
const tick = (t) => { if (!t0) t0 = t;
  if (last && t - last > 50) slow++; last = t; n++;
  if (t - t0 < 20000 && !document.hidden) requestAnimationFrame(tick); };
requestAnimationFrame(tick);
```

Send once, when the page is hidden, with a guard (the hide events
fire more than once): [S842]

```js
let sent = false;
const send = () => { if (sent) return; sent = true;
  out.fps = n && last > t0 ? Math.round(n * 1000 / (last - t0)) : null;
  out.slowFrames = slow;
  navigator.sendBeacon('/beacon', JSON.stringify(out)); };
addEventListener('visibilitychange', () => {
  if (document.hidden) send(); else sent = false; });
addEventListener('pagehide', send);
```

Built: a page with a button running a 350 ms handler. After two taps
the single beacon read INP 352 ms, rated needs-improvement, element
`#slow`, processing 351 ms, input delay 0, presentation delay 0;
two long frames of 359 and 356 ms whose script entry named the page
and the invoker `event-listener` at 350 ms; 45 frames a second and 2
slow frames. Without the sent guard the first run sent two beacons.
The collector was ten lines of Node writing the body to a file.

Decision rule: one beacon per visit, no identifiers, no text the visitor typed,
no cookies. Send it only where the consent design allows measurement ([consent
and data layer](../../frameworks/consent-and-data-layer.md)). Trap: sending on
`unload`; it is skipped on phones and breaks the back-forward cache. [S842]

## 2. Tap to next frame on a canvas

INP names the element tapped; on a canvas that is `canvas`, and the
work behind it is the scene's. Add one number the scene owns: the time
from the finger going down to the next painted frame.

```js
addEventListener('pointerdown', (e) => {
  const t0 = e.timeStamp;
  requestAnimationFrame(() => setTimeout(() =>
    out.taps.push(Math.round(performance.now() - t0))));
}, { capture: true, passive: true });
```

Built: with a 350 ms handler the page recorded 352 and 351 ms for two
taps, matching INP; with a 10 ms handler the numbers follow the
handler. Cap the array at ten and report the largest. Default: send
INP and this together; they should agree to within a frame. Depart:
a canvas with no tap targets (an ambient loop) needs neither.

## 3. Reading the numbers

- **Segment by rung.** The scene rung and the poster rung are
  different pages. A p75 over both hides a bad scene behind good
  posters. Report LCP, INP and CLS per `rung`.
- **p75, not the mean.** The pass line is the 75th percentile of page
  loads. [S842][S1]
- **Frame rate**: read the median of `fps` and the share of visits
  with `slowFrames` above five. A median of 55 with a long tail of
  visits under 30 means one device class is failing; split by
  `deviceMemory` and `hardwareConcurrency` where the browser gives
  them (Chromium only; absent means unknown, never "low"). [S821]
- **Long frames**: group `loaf[].s` by script URL. The top script is the next
  fix. A vendor script on top is a [vendor
  control](../../playbooks/vendor-control-slow-interaction.md) case.
- **Who got what**: the share on each rung is a result in itself. A
  scene rung under half the visits on a site sold on its 3D is a
  finding for the client.

Trap: the frame counter on a throttled background tab; stop at
`document.hidden` and discard visits shorter than three seconds.

## 4. The lab on a page with a scene

Built: Lighthouse 13.8.0, mobile settings, software WebGL, local
server: performance 66, accessibility 100, best practices 100, SEO
100 after fixing a missing description, a link colour and a missing
icon; LCP 0.8 s, layout shift 0.009, total blocking time 7,050 ms,
interactive 9.8 s; long tasks of 3.7 s (once) and about 170 ms (every
scene frame). The blocking time is software rendering under a 4x CPU
slowdown, not what a phone with a GPU does. Rules:

1. Never quote the lab's blocking time or score for a 3D page tested
   without a GPU. Quote LCP and layout shift, which the scene does not
   change, and say the rest was not measured on a GPU.
2. Run the lab twice: the poster rung (reduced motion on) and the scene
   rung. The poster rung is the one search sees.
3. Fix what the lab does show cleanly: console errors, missing
   descriptions, contrast, icons. They cost nothing and showed as
   failures here.
4. Decision rule: the lab is a gate on the poster rung and a
   regression alarm on the scene rung (compare to the last run, not to
   100). The field decides.

Lighthouse CI (`@lhci/cli`, Apache-2.0) runs the same audits on every
build with assertions; use it for the gate ([repos](../../repos-w4.md)).

## 5. Shader compile and first frame

The first `render` call compiles shaders on the main thread. Built
(six materials, three.js 0.187, software WebGL): the plain first
render made one long task of 69 ms (204 ms at 4x CPU slowdown);
`await renderer.compileAsync(scene, camera)` first made none at normal
speed and 158 and 56 ms at 4x. The gain is real but modest here;
the browser's parallel shader compile extension does the work off the
thread on a real GPU. Default: call `compileAsync` before the first
frame and show the poster until it resolves. Depart: a single material
scene. Trap: compiling every material variant up front on a
configurator; compile the visible set and the first likely change.

## 6. Alarms

- A p75 INP over 200 ms on any rung: fix before the next release.
  [S802]
- Scene-rung share falling after a release: a new asset or script moved
  devices down the ladder. Roll back the asset first.
- Context-loss events (count `webglcontextlost`): any rise is a
  memory regression ([threads and budgets](threads-and-budgets.md)).
- `fps` median under 40 on a rung: lower that rung's pixel ratio.

## Fits and does not fit

- **Own beacon** fits a site with consent for measurement and a
  collector on the client's own host; **CrUX and Lighthouse only** fit a
  low-traffic site where a beacon yields too few visits to read.
- **Tap-to-frame number** fits a canvas that takes taps; an ambient loop
  needs only INP and the frame rate.
- **`compileAsync`** fits a scene with several materials; for one
  material it adds code and saves nothing.

## Failure modes

- Judging by the lab score of a scene page.
- One p75 for all rungs.
- A beacon that sends twice, or on `unload`.
- An INP number with no element or script attached.
- Quoting a frame rate measured on a developer's laptop.

## Related

[Performance budget](../../frameworks/performance-budget.md),
[scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md),
[loading order](loading-order.md),
[threads and budgets](threads-and-budgets.md),
[consent and data layer](../../frameworks/consent-and-data-layer.md).
