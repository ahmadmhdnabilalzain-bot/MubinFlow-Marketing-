# 3D: Post effects and what they cost

## D16. Effects after drawing, and their cost
All four passes come from `three/addons/postprocessing/`: files
`EffectComposer.js`, `RenderPass.js`, `UnrealBloomPass.js`,
`OutputPass.js`.
With `OutputPass` the background is tone mapped too, so it no longer
matches the same colour in CSS (it went darker). Bloom also catches
bright metal and can ring a handle with a halo; look, or leave it out.

`EffectComposer` with `RenderPass`, the effect, then `OutputPass` (it
applies tone mapping and colour; without it the picture is wrong).
`composer.setPixelRatio` and `setSize` in the resize step.
```js
new UnrealBloomPass(new THREE.Vector2(1,1), .22, .35, 1);
// strength, radius, threshold: only what is over 1 glows
```
Raise `emissiveIntensity` over 1 on lamps only (ours 1.7). Strength .35
with intensity 4 turned the whole night scene into fog: cheap.
Cost measured: 11 draw calls without bloom, 25 with. Time per frame on a
real chip was not measured. Order to drop on a slow phone: bloom first,
then shadow size, then pixel ratio. Depth of field (`BokehPass`) and
ambient occlusion (`GTAOPass`) add passes; not run. Fix light and
material first: an effect does not hide a weak model.
