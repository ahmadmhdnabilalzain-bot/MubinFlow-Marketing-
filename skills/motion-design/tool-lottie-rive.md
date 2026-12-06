# Lottie and Rive: ready-made animation inside a composition

Read when a designer's animation file (Lottie JSON, dotLottie, or a
Rive `.riv`) is to play inside a piece, instead of being redrawn.
Neither library renders a video by itself: they draw into a page, and
a host (HyperFrames here) seeks them frame by frame.

Verified: 2026-12-06, lottie-web 5.13.0 and @rive-app/canvas 2.57.1
rendered inside HyperFrames 0.10.15 [S58][S59][S65]

## What was proved, and what was not

- Proved: lottie-web (SVG renderer) and Rive (canvas renderer) driven by
  HyperFrames' clock; 23 s for a 6 s piece with three more libraries on
  the page; two renders had identical checksums.
- Not proved: Remotion's `@remotion/lottie`, and dotLottie (the
  HyperFrames skill documents its setup, which needs a local wasm file)
  [S51][S52].
- The Lottie file was authored for the test (a rounded square scaling and
  turning, 90 frames at 30 a second). The Rive file was the avatar
  sample from Rive's public file host; its own licence was not stated at
  the source [unverified], so it was used for the test only and is not
  part of the pack.

## Licence and the file's own terms

Both libraries are MIT [S58][S59]. The animation file has its own
licence. LottieFiles animations are share-alike: the Lottie Simple
License lets files be used commercially but requires that any display
or distribution carry the same terms, treats modifications as derivative
works under the same terms, and does not allow compiling files to build a
competing service [S66][S67]. Do not put LottieFiles files into the
studio's library or a client piece; draw the animation, or take one
whose licence is recorded in the brief. Remotion's `@remotion/lottie`
sits under Remotion's company licence ([tool-remotion.md]
(tool-remotion.md)). Rive files have their own terms: not read.

## Putting a library in a HyperFrames page

Vendor the library files under `lib/` (no CDN at render time):

```
cp node_modules/lottie-web/build/player/lottie.min.js lib/
cp node_modules/@rive-app/canvas/rive.js \
   node_modules/@rive-app/canvas/rive.wasm lib/
```

Lottie (the animation's time is set by the host; the host finds the
instance through `window.__hfLottie`):

```
<div id="lot" style="width:400px;height:400px"></div>
<script src="lib/lottie.min.js"></script>
<script>
window.__hfLottie = window.__hfLottie || [];
const la = lottie.loadAnimation({ container:
  document.getElementById("lot"), renderer: "svg", loop: false,
  autoplay: false, path: "assets/handmade.json" });
window.__hfLottie.push(la);
</script>
```

`autoplay: false` and `loop: false` are required; an animation that
plays by itself runs on the wall clock and drifts. The seek protocol is
in HyperFrames' runtimes notes [S52].

Rive (scrubbed from the host's clock, never played):

```
<canvas id="rv" width="1600" height="800"></canvas>
<script src="lib/rive.js"></script>
<script>
let r = null, name = null;
rive.RuntimeLoader.setWasmUrl(new URL("lib/rive.wasm",
  document.baseURI).href);
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["rive"] = new Promise((res) => {
  r = new rive.Rive({ src: "assets/file.riv",
    canvas: document.getElementById("rv"), autoplay: false,
    layout: new rive.Layout({ fit: rive.Fit.Contain }),
    onLoad: () => { r.resizeDrawingSurfaceToCanvas();
      name = r.animationNames[0]; res(); } });
});
window.addEventListener("hf-seek", (e) => {
  if (r && name) r.scrub(name, e.detail.time % 2);
});
</script>
```

- `setWasmUrl` to a local file: without it the runtime fetches the
  wasm from a public CDN, which a render must not depend on.
- `buildReady` makes the host wait until the file has loaded.
- `animationNames` lists the file's animations; a state machine file
  needs its inputs set from the time instead (the package warns that
  `scrub` is deprecated and will go; check the installed version).
- The `% 2` loops a two-second animation; use the animation's real
  length, which the editor shows, not a guess.

## Under a photograph, over footage, alpha

The page is ordinary HTML: place the canvas or `div` as a clip over the
photograph clip. For compositing elsewhere, render the page with
`--format webm` or `mov` and a transparent `html, body`
([tool-hyperframes.md](tool-hyperframes.md)); alpha was proved for the
page, not separately for these two libraries.

## Arabic and fonts

Text inside a Lottie or Rive file is whatever the designer exported:
outlines (safe) or a font reference (the font must be loaded in the page
or the text falls back). Ask for outlined text, or replace the text with
page text in the composition's own Arabic font ([type-led-pieces.md]
(type-led-pieces.md)).

## Failure modes met

- HyperFrames lint reported three `non_deterministic_code` errors and a
  `requestanimationframe_in_composition` error from inside `rive.js`
  (it uses `Math.random`, `Date.now`, `performance.now` and animation
  frames internally). The render ran and was identical twice because
  the page only ever scrubs; `render --strict` would refuse it.
- Console: "wasm streaming compile failed: Incorrect response MIME
  type", then "falling back to ArrayBuffer instantiation": the project
  server serves `.wasm` without the right type; the fallback worked and
  cost no frames.
- Rive warnings that the default state machine and `scrub` are being
  changed: pin the version in the project and re-test on upgrade.

## What makes the output look expensive or cheap here

A Lottie or Rive file is only as good as its authoring; the page and host
decide how it is drawn. Observed and inherited:

- **Easing.** The curves are in the file (the test file used out
  handle `0.6, 0` and in handle `0.4, 1`: an ease in-out); seeking sets
  the time, so a file looks right at any frame rate. Do not retime with a
  different clock: scale
  the seek time (`t * 0.8`) and keep ease curves unchanged.
- **Blur.** A file's own blur is a layer effect that may not export;
  HyperFrames' `data-motion-blur` applies to elements it finds moving,
  and it softens turns and zooms rather than streaking them [S52]. Not
  measured on these two libraries.
- **Sharpness.** SVG-rendered Lottie is vector, so it stays crisp at a
  2x render; the Rive canvas is raster: set the drawing surface to the
  display size times the pixel ratio (`resizeDrawingSurfaceToCanvas()`,
  as in the skeleton) or it looks soft. Not measured against a 1x
  surface here.
- **Colour.** Both draw sRGB in the page; the output tags come from the
  host ([tool-hyperframes.md](tool-hyperframes.md)).
- **Frame pacing.** Exact, because the host seeks; an animation that
  plays on its own drifts.

## Checks on the output

1. The animation moves: difference score above zero between frames a
   second apart in the animation's box (measuring-a-render.md). In the
   proof, the avatar's box differed in every pair of sampled frames.
2. Edges: no clipped artwork at the box border.
3. A held frame at the end: the animation rests on its last pose, not a
   loop restart (holds-and-ambient-motion.md).
4. Two renders compared by checksum.
