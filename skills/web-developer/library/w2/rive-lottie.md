# Rive and Lottie: which, how heavy, and how to mount them

Use when a site wants an animated icon, an illustrated loop, a mascot,
a button that reacts, or an interactive graphic, and someone has
exported a Lottie file or a Rive file, or asks which to use.

Decision rule: Lottie for one-way vector motion that plays and ends
or loops (a success tick, an empty-cart steam, a logo sting). Rive for
anything with states and inputs (a button with hover, press and
loading; a mascot that follows the pointer; a configurator dial).
Video for real footage and for anything over about 250 KB of Lottie.
[judgment]

We author no mascot, illustration, smoke or logo symbol as vector
shapes (5bd, 4sf): those come from the picture or film models.

Neither player is on the `site_workspace` install allowlist: on a
build made there, use a still or a short video and report the
animation as not built.

Verified: 2026-12-13. Lottie (lottie-web 5.13.0, MIT) and Rive
(`@rive-app/canvas-lite` 2.59.0, MIT) were mounted and run in
Chromium 158 with Playwright, motion allowed and reduced. [S607]

Map: weights, line 26; Lottie, line
51; Rive, line 104;
authoring and hand-off, line 162.

## Weight, measured

Bundled with esbuild, minified, then gzipped (2026-12-13):

- lottie-web light build (SVG renderer): 168.2 KB, 48.2 KB gzipped.
- lottie-web full build: 301.7 KB, 77.5 KB gzipped.
- dotLottie web player: 57.6 KB script, 12.7 KB gzipped, plus a WASM
  file of 1,225,695 bytes. [S627]
- Rive canvas runtime: script 390.5 KB, 99.1 KB gzipped, plus
  `rive.wasm` of 2.41 MB (1.0 MB gzipped).
- Rive canvas-lite runtime: `rive.wasm` of 0.92 MB (0.38 MB gzipped);
  the Rive docs point to it when the file uses no Rive Text, Layouts,
  Scripting or Audio. [S624]
- One small Lottie file (a rotating square, 30 frames): 705 bytes.
  The Rive sample file used in the test: 58.8 KB.

Decision rule: the runtime is the cost, not the file. A 30 KB
animation behind a 1.2 MB WASM runtime is a heavy animation. Choose
Lottie light for loops; reach for Rive only when interaction states
justify a 0.4 to 1 MB runtime, and use canvas-lite when the file
allows it. Load either after first paint, near the viewport. The pack's aims
still stand: 100 KB hero loop, 30 KB icon; far above them, try video.
[judgment] See
[motion and micro-interaction design](../../frameworks/motion-design.md).

## Lottie, mounted and run

Default: the light build (SVG renderer), loaded by dynamic import when
the box is near the viewport, paused when the tab is hidden, a still
last frame when reduced motion is on. [S626][S628]

```js
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function mountLottie(box, data) {
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const { default: lottie } = await import(
      'lottie-web/build/player/lottie_light');
    const anim = lottie.loadAnimation({
      container: box, renderer: 'svg', loop: !calm.matches,
      autoplay: !calm.matches, animationData: data,
    });
    if (calm.matches) anim.goToAndStop(anim.totalFrames - 1, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) anim.pause();
      else if (!calm.matches) anim.play();
    });
  }, { rootMargin: '200px' });
  io.observe(box);
}
```

Measured: nothing was drawn before scroll; 1,200 ms after scrolling
the box into range an `svg` existed and
its rotation changed (the matrix differed across three reads 0.4 s and
1.5 s apart: looping); with reduce, the three reads were identical,
a 90 degree turn, the last frame: the animation sat on its final
pose.

Depart when: the file uses features the light build omits. Open the
file in the light build first; if it renders wrong, move to the full
build or export again. Do not guess.

Trap: Lottie in `svg` renders every shape as a DOM node. A file with
hundreds of shapes is slower than video. Check the layer count and
play it on an emulated mid phone before approving.
[judgment]

Trap: expressions, effects and some blend modes in After Effects do
not export. The designer must preview in the target player, not in
After Effects.

dotLottie (a compressed container for Lottie, with themes and state
machines) is lighter on the network and heavier in WASM; not run
here. [S627][S644]

## Rive, mounted and run

Default: canvas-lite, WASM served from your own origin, state machine
named, mounted when near the viewport, `autoplay` off under reduced
motion, `cleanup()` on teardown. [S624]

```js
import { Rive, RuntimeLoader } from '@rive-app/canvas-lite';

RuntimeLoader.setWasmUrl('/dist/rive.wasm');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function mountRive(canvas, src, machine) {
  let r = null;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    r = new Rive({
      src, canvas, stateMachines: machine, autoplay: !calm.matches,
      onLoad: () => r.resizeDrawingSurfaceToCanvas(),
    });
    window.__rive = r;
  }, { rootMargin: '200px' });
  io.observe(canvas);
  return () => {
    io.disconnect();
    if (r) r.cleanup();
  };
}
```

Measured with a public sample file (58.8 KB, three animations and
one state machine, `bumpy`): after scrolling the canvas into range,
Rive loaded, the machine played, the canvas held 90,400 painted
pixels, and the frame rate stayed at 60 (95th percentile 16.8 ms).
With reduce, Rive loaded, did not play, and drew its first frame.
No console error once the WASM was served with the right type.

Two rules from the Rive docs, both mattering here:

- Name the state machine. Without `stateMachines`, the instance may
  play only the first linear animation. [S624]
- Call `cleanup()` when the graphic goes away: Rive creates C++
  objects that JavaScript will not collect. [S624]

Trap, measured: serve `.wasm` as `application/wasm`. With the wrong
type the browser logged "wasm streaming compile failed ... Incorrect
response MIME type" and fell back to a slower ArrayBuffer
instantiation. Set the type at the host.

Trap: a canvas whose drawing surface is not resized. Call
`resizeDrawingSurfaceToCanvas()` in `onLoad` and again on resize, or
the graphic is blurry on a high-density screen. [S624]

Depart when the Rive graphic is purely decorative: under reduced
motion do not load Rive at all; show a poster image. That saves the
whole WASM for those visitors. [judgment]

## Who makes the file

The agent does not author motion files. The Lottie comes from After
Effects with a Lottie exporter, or from a LottieFiles source; the Rive
file from the Rive editor. The agent writes the spec
([motion and micro-interaction design](../../frameworks/motion-design.md)), caps
the
size, mounts it as above, and judges the played result on the real
page. Ask the file's maker for: a poster frame, the final-pose frame
number, the state machine and input names, and the licence of any
source file. [judgment]

Licences: Rive's web runtime (rive-wasm) and lottie-web are MIT; read
the file's own licence if it came from a marketplace. [S625][S628]

## Fits and does not fit

Fits: Lottie: one-way loops under about 50 KB. Rive: state-driven graphics
  that react to input. Video: footage or anything heavy.
Does not fit: Decorative loops behind a 1 MB runtime; a file the light Lottie
  build cannot play; a graphic that is the only way to reach a control.
Fallback when it does not fit: a still or a short video. Name why this choice
  fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- Lottie JSON of 800 KB used as a hero: video would be 5 times lighter.
- A Rive graphic with no keyboard path: if it acts as a button, put a
  real `button` around it and drive the input from its events.
- The animation keeps running in a hidden tab or off screen: pause on
  `visibilitychange` and on leaving the viewport.
- Rive WASM and a Lottie player both on one page for two icons:
  pick one runtime per page.
