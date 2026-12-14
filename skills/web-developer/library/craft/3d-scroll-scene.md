# Scroll-driven scene: Lenis plus our own timeline

Verified: 2026-12-14

When you need X, read from the line of Y: code is under "Minimal
code"; the test is under "Test".

## Technique

One sticky stage holds a fixed canvas and the text panels. Lenis
smooths scroll; our own loop reads progress, samples camera keyframes
and sets panel opacities. No GSAP: see
[gsap-to-open-map.md](../../frameworks/gsap-to-open-map.md). Demo:
`07-scroll`.

## Who uses it

Lusion runs a single fixed canvas under a smooth-scroll page
[S39216]. Apple pins nothing in WebGL: its local nav is the only
sticky element [S39218].

## Minimal code

```html
<main style="height: 520svh">
  <div class="pin" style="position: sticky; top: 0; height: 100svh">
    <canvas id="c"></canvas> <section class="panel">...</section>
  </div>
</main>
```

```js
const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
renderer.setAnimationLoop((now) => {
  lenis.raf(now);                       // one clock for scroll + render
  const p = lenis.scroll / lenis.limit; // 0..1
  camera.position.copy(sample(posKeys, p));
  camera.lookAt(sample(aimKeys, p));
  panelWeights(n, p).forEach((w, i) => {
    panels[i].style.opacity = w;
  });
  renderer.render(scene, camera);
});
```

`sample` eases between keyframes with smoothstep; `panelWeights`
overlaps neighbours by 0.5 of a section so weights sum to 1 or more
(`src/lib/timeline.js`) [S39215].

## Settings that matter

- Wrapper 520svh for four sections; use `svh`, not `vh`, so phone
  toolbars do not shift the pin.
- Lenis `lerp` 0.1; `autoRaf: false` and call `lenis.raf` in the
  render loop [S39215].
- Panel overlap 0.5; first and last panels hold at weight 1 at the
  ends.
- Never toggle `visibility`, `display` or unmount the canvas on
  scroll. Never `renderer.setAnimationLoop(null)` off screen without
  a restart on return.
- Portrait: push keyframes back (+6.5 z, +0.8 y) or fit the first
  one with [portrait fit](3d-portrait-fit.md).

## Test

`tools/scroll-check.mjs` scrolls 41 positions through `lenis.scrollTo`
(immediate) at 1440 and 375 and fails if the panel weights sum under
0.99. Result in the lab: both widths pass, no blank position.

## Failure it prevents

A blank panel at a hand-off (opacity 0 on both neighbours); a canvas
that goes black when its parent scrolls out; a camera that jumps
because scroll and render run on different clocks.

## Phone version

Same timeline, farther camera, shadow res 256, no floor. Touch scroll
stays native (Lenis `syncTouch` off by default) [S39215].

## Sources

[S39215] Lenis README. [S39216] Lusion. [S39218] Siri.
