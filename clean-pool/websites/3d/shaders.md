# 3D: GLSL shaders for light, air and transitions

## D13. Shaders for light, air and transitions
Never to draw a picture (B14). Three that ran:

**A cut by light** (the thing turns into its own line drawing). Clip the
model with a plane, draw its own edges on the other side, ride a thin
additive blade on the cut:
```js
renderer.localClippingEnabled = true;
const plane = new THREE.Plane(new THREE.Vector3(1,0,0), 2);
mesh.material.clippingPlanes = [plane];          // keeps x > -constant
const lines = new THREE.LineSegments(
  new THREE.EdgesGeometry(mesh.geometry, 22), new THREE.LineBasicMaterial({
    color: ink, transparent: true, opacity: .28,
    clippingPlanes: [new THREE.Plane()] }));     // the other side
mesh.add(lines);
// per frame, x = the blade: plane.constant = -x;
// lines plane: set(new THREE.Vector3(-1,0,0), x)
```
The blade is a `PlaneGeometry(.05,.75)` with a `ShaderMaterial`
(`blending: AdditiveBlending`, `depthWrite:false`, brightness
`pow(1-abs(uv.x-.5)*2, 6)` faded to the ends by `sin(uv.y*PI)`), facing
the camera, on only while cutting. End a custom fragment shader with
`#include <colorspace_fragment>` or the colour is wrong.

**Air.** `scene.fog = new THREE.Fog(background, near, far)`, the fog
colour equal to the background. Set near and far from the camera's
distance on every resize, or a phone (camera further back) loses the
whole scene in fog; two of ours did.

**A transition by noise** (the thing arrives out of the dark): `webgpu.md`.
