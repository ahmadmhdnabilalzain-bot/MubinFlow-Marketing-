# Instanced field: 10k+ lit objects with a spring in a texture

Verified: 2026-12-14

Refused for client work (5bc): particle clouds are pictures drawn in
code. Use a generated film or picture from the client's own idea, the
client's own material, or a plain ground.

When you need thousands of real, lit objects that react to the pointer
and settle back, read from "Technique". Parent recipe:
[GPU particles](cap-gpgpu.md). The field code is not in the
starter (the demo is headlined "Cones that lean away."):
write it from the snippets below with `site_workspace` write.

## Technique

One `InstancedMesh` of a supplied low-poly model in a grid (a glb with
a record; a cone or other solid built in code is refused, 5ad; the
demo's cones are the record of the lab, not a pattern). Each instance
has a texel in a displacement texture and a velocity texture. A
compute pass runs a damped spring per texel (`a = -k d - c v + push`),
so return to rest and overshoot cost the CPU nothing. The stock
`MeshStandardMaterial` is patched with `onBeforeCompile` so each
instance reads its own displacement, tilts away from it and lifts.
Lighting, environment and shadows stay three's own, so the objects are
really lit.

## Who uses it

Lusion's home hero is a lit, glossy, instanced cluster (blue, black,
white) inside a rounded frame [S39320]; its bundle builds particles as
instanced meshes that read a state texture [S39321]. We use the same
pattern (instance reads the state texture, real lighting) with a
spring grid instead of physics bodies. Honest gap: the reference
objects are bespoke glossy forms; ours are faceted cones, so the look
is closer to a pin-art field than to Lusion's hero.

## Minimal code

Grid and ids: the sim texture is `cols x rows`, each instance gets
`aRef = ((ix + .5) / cols, (iy + .5) / rows)`:

```js
geo.setAttribute('aRef', new InstancedBufferAttribute(ref, 2));
mesh.setColorAt(i, tint(x, y, rand));        // per-instance colour
mesh.frustumCulled = false;   // bounds do not know about displacement
```

Splice the material (rotation about the axis perpendicular to the
displacement tilts the tip toward it):

```js
material.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { tDisp, uTilt });
  sh.vertexShader = sh.vertexShader
    .replace('void main() {', `attribute vec2 aRef; ... ${rotAxis}
void main() {
  vec3 dsp = texture2D(tDisp, aRef).xyz;
  vec3 ax = normalize(vec3(-dsp.y, dsp.x, 0.0) + vec3(1e-5, 0., 0.));
  mat3 rm = rotAxis(ax, min(length(dsp.xy) * uTilt, 1.2));
  vGlow = clamp(length(dsp) * 1.6, 0.0, 1.0);`)
    .replace('#include <beginnormal_vertex>',
      'vec3 objectNormal = rm * vec3(normal);')
    .replace('#include <begin_vertex>',
      'vec3 transformed = rm * vec3(position) + dsp;');
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += vColor.rgb * vGlow * 0.9;`);
};
```

The instance matrix holds only a translation and a z scale, so adding
`dsp` before it is a displacement in the field's local space. Velocity
pass (`src/shaders/field-vel.glsl`):

```glsl
float fall = exp(-dot(away, away) / (uRadius * uRadius));
vec3 f = -uK * d - uC * v;
f.xy += normalize(away + 1e-4) * uPush * fall;   // push out
f.z += uLift * fall;                             // rise
f.xy += uPointerVel.xy * uSwipe * fall;          // drag with the swipe
```

Pointer: raycast to the field's own plane (the group is tilted), then
`group.worldToLocal`. The autopilot aims in NDC and intersects the same
plane, so it also lies on the field. A `PointLight` follows the pointer
so the reaction is lit, not only tinted.

## Settings that matter

Tuned on stills [judgment]:

- Counts: about 14,400 desktop (128 x 113 grid in the shot), about 5,200
  phone (41 x 127). `cols = round(sqrt(count * aspect))`,
  `rows = round(count / cols)` so cells stay square.
- Spring k 38, damping c 3.4: damping ratio 0.28, one clear overshoot.
  Push 0.6 x field width, lift 2.2 x width, swipe 0.2, radius 0.08 x
  width, tilt 3.5 rad per unit of displacement.
- Object: radius 0.42 cell, height 1.7 cell, its long axis toward the
  camera, flat shading, metalness 0.45, roughness 0.32; the lab's 10
  triangles per instance made about 145k in total.
- Light: `RoomEnvironment` through `PMREMGenerator` at intensity 0.25, key
  directional 1.0, ambient 0.12, pointer point light 90 cd, range 7,
  decay 2. More environment washed the facets flat.
- Palette four stops, dark teal to pale aqua (`#0a2636` to `#a4dfe6`),
  a coral pointer light `#f2a083`; the first version used a full
  rainbow and read as noise. No pure white, no purple-blue.
- Field tilted 0.62 rad back; camera raised 2.2 units.
- Left scrim (gradient to transparent) behind the copy for contrast.

## Phone version, reduced motion, poster

Low tier: 5.2k instances, half-float state, DPR 1.25; touch has no
hover, so the autopilot path moves the dent (it hands over to the real
pointer on `pointermove`, and returns after 4 s idle). Reduced motion:
the sim runs 70 steps to one designed frame (a dent left by a fixed
path), then stops; no loop, no autopilot
. No GL: the poster, canvas only, 505 KB
desktop and 261 KB phone.

## Pitfalls hit

- `tDisp` is null until the first compute: call `field.step()` once
  before the first render or the shader samples nothing.
- Frustum culling hides the whole mesh when the base bounds leave the
  view; set `frustumCulled = false`.
- Normals must rotate with the tilt (patch `beginnormal_vertex`), or
  lighting does not follow the motion.
- Cells stretched on portrait until count, width and height all used
  one aspect; derive the grid from the plane's aspect, not the screen's.
- Push too high exposes the background ("craters"): keep push under
  0.7 x width and lift above it.

## Test

Capture two states with `site_look`: pointer swept across for 70 ticks, and
rest. Check every width of the list (320, 390, 768, 1024, 1440, 1920 px and a
phone held sideways) with `site_check`. Real GPU timing not measured.

## Failure it prevents

10k `Object3D` updates per frame on the CPU; a flat unlit "dots" field
that ignores light; springs that snap instead of overshooting.

## Sources

[S39320] [S39321] Lusion hero and bundle.
