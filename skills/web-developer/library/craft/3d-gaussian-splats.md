# Gaussian-splat scenes in three.js: walk-throughs of real places

Verified: 2026-12-15

Read when a property, showroom, fit-out or venue must be explored in
3D from real photographs, and a modelled scene would look invented.
Read the weight budget and the fallback before you promise it.

## When it is right

- Right: a captured real place or object the visitor orbits or walks
  through: a show apartment, a showroom floor, a villa. The picture
  is the evidence, so it must be photographic. [judgment]
- Wrong: a product that must open, move parts or take a configurator
  (use a glTF model, see [3D menu](../rich/playbook-3d-menu.md) and
  [glTF assets](3d-gltf-assets.md)); anything needing exact
  measurements or collision; a hero that must paint in under two
  seconds on a phone. [judgment]
- A splat is a cloud of soft, semi-transparent ellipses. It looks
  best from near where the camera stood and breaks up away from it,
  so limit the camera to a short orbit or a rail. [judgment]

## Two renderers, one choice

Our builder lists neither Spark nor three's splat addons today (5ad):
report that to the operations-manager before promising a splat page.

1. Spark (`@sparkjsdev/spark`): a splat renderer built for three.js
   on WebGL2. Licence MIT [S41129]. It needs `three` 0.180 or later
   [S41130]. It reads `.ply`, `.spz`, `.splat`, `.ksplat` and `.sog`
   [S41130]. Default for pages: it fits our WebGL stack and mixes
   splats with ordinary meshes.
2. three.js itself: the addons `GaussianSplat`, `SPZLoader`,
   `SPLATLoader`, `KSPLATLoader` and a glTF extension for
   `KHR_gaussian_splatting` sit in the addons folder of the
   repository (package version 0.187.0 when read). `GaussianSplat`
   needs `WebGPURenderer`; `WebGLRenderer` is not supported
   [S41131]. Use it only when the page already runs the WebGPU
   renderer. Confirm the addon exists in the release you install
   [unverified for the pinned release].

Minimal Spark code (from its README, adapted):

```js
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
const spark = new SparkRenderer({ renderer }); // antialias: false
scene.add(spark);
const room = new SplatMesh({ url: '/art/apartment.spz' });
room.quaternion.set(1, 0, 0, 0);   // captured scenes are often flipped
scene.add(room);
```

Import it after first paint, like every scene library
([loading order](../rich/loading-order.md)).

## Weight and splat budget

- Splat count, not file size, decides the frame rate. Spark's own
  guide: iPhone 1 to 3 million splats, Android 1 to 2 million,
  desktop 1 to 5 million. Many splats packed in a small screen area
  cost blending time [S41130].
- File: `.spz` is typically about ten times smaller than the matching
  `.ply` [S41132]. Ship `.spz`. Set our page budget at 8 MB for the
  phone file and 25 MB for desktop; the import limit is 25 MB a file
  ([art ordering](art-ordering.md)). [judgment]
- Tune: `antialias: false` on the renderer; cap the pixel ratio at 2;
  lower `maxStdDev` from its default of about 2.8 to the square
  root of 5 if frames drop [S41130].
- Phone: its own, smaller capture or decimated file (about one
  million splats), served by width. Never send the desktop file to a
  phone. [judgment]

## Poster fallback

Splats are WebGL work and heavy, so the page must stand without
them: an HTML `h1`, a still of the room as `<picture>`, and a
button "Explore in 3D" that loads Spark and the file only on press
(or on idle for a high tier). Show the still alone for reduced
motion, no WebGL, software GL or Save-Data; follow
[poster fallback](3d-poster-fallback.md) and
[performance tier](3d-performance-tier.md). Make the still from the
splat itself at the camera the page uses.

Right to left: mirror the controls and the hint text; do not mirror
the room.

## How the file reaches the site

A splat file is bytes the client or a capture partner supplies; we do
not generate one here. It reaches the site only in one of two ways: a
starter that ships it in `public/`, or a `site_workspace` `import`
([art ordering](art-ordering.md)). Never hotlink it from a capture
service. The import act lists allowed extensions; `.spz`, `.ply`,
`.splat` and `.ksplat` are not on that list when read, so the import
refuses them. Report it to the operations-manager as a plan fault
before building; a `.glb` carrying `KHR_gaussian_splatting` is on the
list, but check that the file loads before you rely on it [unverified].
Record the owner and licence of the capture, and the consent of any
person or number plate in frame.

## Failure modes

- The room is upside down: set the quaternion as above.
- The phone stalls: too many splats; send the phone file.
- The camera leaves the capture area and the room dissolves: clamp
  the orbit.
- Splats drawn over solid objects at the wrong depth: render meshes
  and splats through the one Spark renderer.

## Sources

[S41129] Spark licence. [S41130] Spark README, package and
performance guide. [S41131] three.js addons. [S41132] SPZ format.
