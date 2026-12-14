# Poster fallback: a still for reduced motion, no GL, software GL

Verified: 2026-12-14

## Technique

Render the live scene to stills at build time and serve them as the
first paint. Show the poster alone when reduced motion is set, WebGL
is missing, or the GPU is software. Demo: `09-poster`.

## Who uses it

Umbrel ships `-poster.webp` frames beside its device videos
[S39220]; Apple and Endless Tools ship baked mp4 only [S39218][S39219].
The still is the product on those sites.

## Minimal code

```html
<picture class="poster">
  <source media="(max-width: 699px)" srcset="/posters/hero-phone.jpg">
  <img src="/posters/hero-desktop.jpg" width="1600" height="1000"
    alt="..." style="object-fit: cover; object-position: 70% 60%">
</picture>
<canvas class="stage" style="opacity: 0"></canvas>
```

```js
if (detectTier().name === 'poster') return;   // poster stays
await afterLcp();                             // then import three
const { mountHero } = await import('./hero-scene.js');
await mountHero(canvas);
canvas.classList.add('on');                   // 0.6 s fade over poster
```

Build the stills with `tools/poster.mjs`: open
`09-poster.html?bare=1&still=1&tier=high` at 1600x1000 and 780x1688,
screenshot, save jpg (27 KB each for a flat studio backdrop).

## Settings that matter

- Poster aspect equals the real viewport aspect (16:10 and 390:844).
  A 828x1100 phone poster cropped the card at the edge; 780x1688 fits.
- `<link rel="preload" as="image" fetchpriority="high">` per media.
- Same fit function as the live scene, so poster and canvas match.
- Strip HUD and copy from the capture (`bare`).
- Software GL test: `/swiftshader|llvmpipe|software/i` on the
  unmasked renderer string. In the lab, 09 correctly served the
  poster under SwiftShader.

## Failure it prevents

A blank hero without WebGL; a poster cropped on phones; layout shift
when the canvas replaces the image; text baked into the poster.

## Phone version

Own poster file, own `<source media>`, same band as the live fit.

## Sources

[S39219] Endless Tools. [S39220] Umbrel. [S39218] Siri.
