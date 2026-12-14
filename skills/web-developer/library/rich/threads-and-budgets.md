# Rich sites: threads, GPU and memory budgets, phones

Use when a scene or animation costs main-thread time, when a heavy page must
hold on a mid-range phone, or when a budget for pixels, draw calls and texture
memory has to be written before building. It extends [scroll and frame
budgets](../../frameworks/scroll-and-frame-budgets.md) (the trace and the
five-line budget); the ladder is in [scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md).

Decision rule: a frame is paid for in three places: main-thread script,
GPU fill (pixels drawn) and GPU memory (what stays resident). Name
which one a scene spends most of before touching anything; each has a
different cure. Cut pixels first, because they scale with the square
of the pixel ratio and cost nothing in design.

Verified: 2026-12-13. Built and run here with Playwright and Chromium
on software WebGL (no GPU). Frame times in this file are for ratios
between settings, not for any phone. Say so beside every number you
quote to a client.

## 1. Pixels: cap the ratio

Built (three.js 0.187, a torus knot, a 390 by 844 canvas, 20 frames
timed with a read-back to force completion):

| Pixel ratio | Pixels | ms per frame | ms per megapixel |
|-------------|--------|--------------|------------------|
| 1 | 329,160 | 8.4 | 25.6 |
| 1.5 | 740,610 | 15.2 | 20.5 |
| 2 | 1,316,640 | 27.1 | 20.6 |
| 3 | 2,962,440 | 66.9 | 22.6 |

The cost per megapixel stayed between 20 and 26 ms, so frame time followed pixel
count: ratio 3 drew nine times the pixels of ratio 1. A real GPU is far
faster, but fill-bound scenes (full-screen shaders, large transparent
layers, post-processing) scale the same way.

A practitioner list advises capping at 2 or 3 on phones [S852]; this pack
caps lower because the cost is square in the ratio and the loss is slight.

Default: `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))` on the mid
tier and 2 on the flagship tier (the tiers are in [scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)); in R3F `dpr={[1,
1.5]}`. Depart: a product viewer where a visitor zooms on a surface may go to 2
while idle and drop to 1.5 while the model moves. Trap: reading the device's
ratio and drawing at it; phones report 3. [S822]

Adapt at run time: `PerformanceMonitor` from drei averages the frame
rate and calls `onDecline` and `onIncline`; lower `dpr` or switch off
post-processing in `onDecline`. [S825] Give it a floor so it cannot
flip-flop (its `flipflops` option). Built here only as the frame
sample in [loading order](loading-order.md): median above 33 ms
in the first second disposes the scene.

## 2. On-demand rendering

A scene that rests (a menu dish between taps, a configurator waiting)
should draw nothing. R3F: `<Canvas frameloop="demand">`, and call
`invalidate()` where something mutates outside React (camera
controls). [S822] Built: the same scene idling for two seconds drew
120 frames with `frameloop="always"` and 0 with `"demand"`.

Plain three.js: render in a function called by changes, not in a
permanent loop. Visibility: stop the loop when the canvas leaves the
screen. Built with an `IntersectionObserver`: 37 frames in 0.6 s while
visible, 0 in 0.8 s once scrolled out. Decision rule: every scene has
both (demand when still, stopped when hidden). Trap: demand mode with
a damped control that keeps moving; call `invalidate()` from its
change event or the model stops mid-glide. [S822]

## 3. Main-thread work: yield, then move it

A tap that starts 400 ms of work shows its result after the work.
Built (web-vitals attribution build, one tap, 40 chunks of 10 ms):

- one block of 400 ms: INP 400 ms;
- the same work with `await scheduler.yield()` (fallback
  `setTimeout`) between chunks: INP 16 ms.

```js
const yieldToMain = () => globalThis.scheduler?.yield
  ? scheduler.yield() : new Promise((r) => setTimeout(r));
for (const chunk of chunks) { work(chunk); await yieldToMain(); }
```

Tasks over 50 ms block input; yield between units. [S804][S803]
Decision rule: yield first; move to a worker only when yielded work
still misses frames. Trap: `await` of an already-resolved promise
does not yield; only a task boundary does. [judgment]

## 4. Moving the renderer to a worker

`canvas.transferControlToOffscreen()` gives a canvas a worker can
draw into; the main thread keeps only layout and input. [S812][S813]

```js
const c = document.getElementById('c');
if ('transferControlToOffscreen' in c) {
  const w = new Worker('/worker.js', { type: 'module' });
  const off = c.transferControlToOffscreen();
  w.postMessage({ type: 'init', canvas: off, w: 390, h: 300, dpr: 1 },
    [off]);
} else { /* draw on the main thread: the default path */ }
```

In `worker.js`, `new THREE.WebGLRenderer({ canvas })` with the
transferred canvas, size set by message, and `self.requestAnimationFrame`
for the loop. Built, three.js 0.187 in a module worker (the module was
imported by URL, no import map): ten taps each blocking the main thread
300 ms; frames drawn over the same period: 52 with the scene on the
main thread, 208 with it in the worker. No errors logged.

Decision rule: use a worker when the scene is the page's main
experience and the main thread also runs things you cannot remove
(a heavy framework, a tag manager, a store). Default: main thread
with the guards above; a worker adds messaging, resize relay and input
relay. Depart: a scene with no DOM interaction (an ambient loop).
Rules without code (not built here; [judgment]):

- Forward pointer positions and resize by message; the worker has no
  DOM events. Keep the message small and coalesce to one per frame.
- Loading a model in the worker keeps parse time off the main thread;
  textures decode there too.
- Keep the poster as the fallback: a worker that fails to start must
  leave the poster, not a blank block.
- `@react-three/offscreen` (MIT, version 0.0.8) packages the idea for
  R3F; study it, version 0.0.x moves ([repos](../../repos-w4.md)).

Trap: a worker hides main-thread cost from the trace you read; read
the worker's own thread in the trace. [S813]

## 5. Draw calls, triangles, textures

Starting points for a phone-class page [judgment], adjusted by the
trace on the real phone:

| Item | Mid tier | Flagship tier |
|------|----------|---------------|
| Draw calls per frame | 100 | 200 |
| Triangles per frame | 150,000 | 400,000 |
| Texture memory resident | 96 MB | 200 MB |
| Largest texture | 2048 by 2048 | 4096 by 4096 |
| Lights casting shadows | 1 | 2 |
| Post-processing passes | 0 | 2 |

The 100-call figure matches published three.js guidance for mobile.
[S841] Read the live numbers from `renderer.info.render.calls` and
`.triangles`, and `renderer.info.memory` for the count of textures and
geometries; built: the knot scene showed 1 call, 7,680 triangles, 1
geometry; JS heap 5 to 7 MB.

Texture memory is arithmetic, not a guess: bytes are width times height times 4
for RGBA, and a full mip chain adds a third. A 2048 square RGBA texture holds
21.3 MiB (mebibytes of 1,048,576 bytes) with its mips; a 4096 square holds 85.3
MiB, nearly the whole mid-tier budget. GPU-compressed textures (KTX2 with Basis,
W1) stay small on the GPU; a PNG or JPEG decodes to full RGBA there whatever its
file size. The checker in
[`scripts/rich-site-check.mjs`](../../scripts/rich-site-check.mjs) does this sum
from a manifest and fails a scene over its tier.

Decision rule: write the tier row in the build file; a scene over it
drops the largest item, not a random one. Trap: judging by file size.
A 300 KB JPEG at 4096 square is 85.3 MiB resident.

## 6. Context loss and memory pressure

When the GPU runs out of memory the browser drops the context and
fires `webglcontextlost`. [S818] Handle it: cancel the default, stop
the loop, show the poster. Built: after a forced loss, the live class
was removed, the poster remained in the DOM and no page error was
raised.

```js
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault(); stop(); hero.classList.remove('live');
});
```

Dispose on leaving a route: geometries, materials, textures, render
targets and the renderer; three.js does not free GPU objects by
itself. [S824] Reuse materials and geometries; mounting and
unmounting costs a compile each time. [S823] Trap: a single-page app
that creates a new renderer on each route visit and never disposes
the old; the second visit loses the context.

## 7. Phone checks before launch

1. 1. A trace on a real mid-range phone for the heaviest scene ([scroll and
   frame budgets](../../frameworks/scroll-and-frame-budgets.md)); none held:
   label it "throttled profile, not a phone".
2. Ten minutes of use, five route changes: memory flat in the browser's
   task manager; no lost context.
3. Warm the phone: a scene that runs 60 frames a second for 20 s and
   then 30 is a thermal problem; lower the ratio or the load.
4. Low-power mode and a data saver set: the page reaches the poster
   rung ([loading order](loading-order.md)).

## Which approach fits which brief

- **Pixel-ratio cap** fits every scene; the cap value depends on how
  much the visitor zooms (1.5 idle for a menu, 2 for a close-up product).
- **Yield first, worker second** (sections 3 and 4): yielding fits a
  scene sharing a page with ordinary scripts; a worker fits a scene that
  is the main experience beside work you cannot remove. A worker does
  not fit a scene needing heavy DOM interaction.
- **On-demand rendering** fits a resting menu or configurator; it does
  not fit a scene that always moves (an ambient loop, which needs only
  the off-screen stop).
- **Compressed textures** fit a model with many large maps; for two
  small textures the saving does not repay the pipeline.

## Failure modes

- Drawing at the device pixel ratio.
- A permanent loop for a scene that rests or is off screen.
- Meeting a 400 ms task with a worker before trying to yield.
- A texture budget stated in kilobytes of file, not megabytes resident.
- Disposing the renderer but not its textures.

## Related

[Scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md),
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md),
[3D asset rules](../../frameworks/3d-asset-rules.md),
[loading order](loading-order.md),
[field measurement](field-measurement.md).
