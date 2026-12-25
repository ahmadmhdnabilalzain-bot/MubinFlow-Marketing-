# Postprocessing: bloom, depth of field, grain, vignette

Verified: 2026-12-14

## Technique

Use pmndrs `postprocessing`: one `EffectPass` holding bloom, depth of
field, tone mapping, vignette and grain, with a per-tier list. Demo:
`06-post`.

## Who uses it

Lusion runs WebGL2 with `antialias: false`, which is the setup for a
post chain that does its own anti-aliasing [S39216]. Unicorn Studio
contexts are `antialias: false` too [S39217].

## Minimal code

```js
renderer = new WebGLRenderer({ canvas, antialias: false });
renderer.toneMapping = NoToneMapping; // the composer tone-maps
const composer = new EffectComposer(renderer, {
  frameBufferType: HalfFloatType, multisampling: 4 });
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new EffectPass(camera,
  new DepthOfFieldEffect(camera, { worldFocusDistance: 9,
    worldFocusRange: 3.2, bokehScale: 3.2 }),
  new BloomEffect({ intensity: 1.1, luminanceThreshold: 1.0,
    luminanceSmoothing: 0.15, mipmapBlur: true, radius: 0.7 }),
  new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  new VignetteEffect({ offset: 0.4, darkness: 0.3 }),
  grain));
// grain: new NoiseEffect({ premultiply: true,
//   blendFunction: BlendFunction.SOFT_LIGHT });
// grain.blendMode.opacity.value = 0.1;
```

Render with `composer.render()`, and call `composer.setSize` on resize
(it respects the renderer pixel ratio) [S39214].

## Settings that matter

- Bloom threshold 1.0: only emissive above 1 glows (the lamp at
  emissive intensity 6). Lit UI stays at or below 1 and never blooms.
- Grain opacity 0.1 with SOFT_LIGHT. At 0.35 it ruined the shot.
- Vignette darkness 0.3 or less; more greys the backdrop.
- Put ToneMappingEffect after bloom and before vignette and grain, in
  the same pass so it costs one fullscreen draw.
- Depth of field: focus on the hero at its distance; range 3 units.

## Budget by tier

- High: bloom + dof + vignette + grain, MSAA 4, half-float buffer.
- Low (phones): vignette + grain only, MSAA 0 [judgment]. Drop dof
  first, then bloom.
- Poster tier: no composer at all.

## Failure it prevents

Double tone mapping (renderer and composer); bloom on UI; heavy grain;
jagged edges from `antialias: true` plus a composer (it does nothing
useful); a backdrop that turns grey under tone mapping.

## Phone version

As the low list above. Measure on a mid-range phone if one is held,
else a throttled profile labelled as such; the lab's software GL gave
no frame times [judgment].

## Sources

[S39214] postprocessing 6.39.6. [S39216] Lusion. [S39217] Unicorn.
