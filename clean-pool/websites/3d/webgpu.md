# 3D: TSL and WebGPU, with the WebGL fallback

## D14. TSL and WebGPU, with WebGL fallback
`WebGPURenderer` uses WebGPU where there is one and WebGL 2 elsewhere.
TSL is JavaScript that becomes either shader, so write it once. Import
map: `"three"` and `"three/webgpu"` to `build/three.webgpu.js`,
`"three/tsl"` to `build/three.tsl.js`.
```js
const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
await renderer.init();                    // before anything else
const shown = uniform(0);                 // 0 to 1, you drive it
const n = mx_noise_float(positionWorld.mul(14)).mul(.5).add(.5);
const reach = shown.mul(1.2).sub(.1);
const edge = float(1).sub(smoothstep(0, .06, reach.sub(n)));
const m = new THREE.MeshStandardNodeMaterial(); // copy maps across
m.maskNode = n.lessThan(reach);           // not there yet: not drawn
m.emissiveNode = color(accent).mul(edge.mul(3));
const near = uniform(1), far = uniform(9);   // from camera distance
scene.fogNode = fog(color(ground), rangeFogFactor(near, far));
```
A rim light is `float(1).sub(normalWorld.dot(view).abs()).pow(4)`. With
this renderer set the HDR `mapping = EquirectangularReflectionMapping`
and give it to `scene.environment` (no PMREM code). Node materials and
GLSL `ShaderMaterial` do not mix: pick one renderer per page.
What ran: the WebGL 2 fallback (`forceWebGL: true`) at both sizes. The
WebGPU path started here but drew nothing in a headless browser, so test
it on a real device before using it. If the page needs no TSL, use
`WebGLRenderer`: it is the proven one.
