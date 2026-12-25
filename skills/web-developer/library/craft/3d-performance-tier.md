# Performance tier: GPU, DPR cap, lazy load after LCP

Verified: 2026-12-14

## Technique

Classify the device before importing three.js, cap pixels, load the
scene after LCP, and drop passes by tier. Demo: `10-perf` prints each
decision.

## Who uses it

Lusion's bundle sets `DPR = Math.min(1.5, devicePixelRatio)`,
`MAX_PIXEL_COUNT = 2560 * 1440`, `USE_PIXEL_LIMIT = true` and a mobile
width of 812 [S39216]. Apple, Endless Tools and Umbrel set
`preload="none"` on most videos and pause them off screen
[S39218][S39219][S39220].

## Minimal code

```js
const gl = document.createElement('canvas').getContext('webgl2');
const ext = gl?.getExtension('WEBGL_debug_renderer_info');
const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
const tier = !gl || reduce || /swiftshader|llvmpipe|software/i.test(name)
  ? 'poster' : (coarse || weak || innerWidth < 700) ? 'low' : 'high';
const dpr = Math.max(1, Math.min(devicePixelRatio, cap,
  Math.sqrt(budget / (w * h))));
```

Tiers in `src/lib/tier.js`: poster (no GL), low (DPR 1.25, 1.2 MP,
256 px shadow, vignette and grain), high (DPR 2, 3.7 MP, 1024 px
shadow, all passes) [judgment]. `?tier=` forces a tier for tests.

## Settings that matter

- Budget in pixels, not only DPR: a 4K display at DPR 2 is 33 MP.
- Weak device: `deviceMemory <= 4` or `hardwareConcurrency <= 4`;
  coarse pointer; width under 700 [judgment].
- `afterLcp()`: PerformanceObserver on `largest-contentful-paint`,
  then 150 ms, with a 2.5 s timeout. The poster is the LCP element.
- Do not import three in the entry chunk. The lab splits it: the
  three chunk is 616 KB (155 KB gzip).
- One context per scene is costly: Unicorn runs one per shader
  scene [S39217]; prefer one fixed canvas [S39216].
- Pause the loop when the tab or stage is hidden; resume on return.

## Failure it prevents

A phone running 3.7 MP of bloom; a three.js download that delays LCP;
a software-GL machine locked at 2 fps.

## Phone version

The low tier above. Verify on a mid-range phone if one is held, else a
throttled profile labelled as such; lab frame times are not available.

## Sources

[S39216] Lusion. [S39217] Unicorn. [S39218][S39219][S39220] baked
media. [S39212] three.js r187.
