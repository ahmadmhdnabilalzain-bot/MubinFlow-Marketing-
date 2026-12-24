# glTF pipeline: Blender to a fast .glb

Use when a model leaves Blender for a page: modelling for the web, baking,
export settings, compression and the build step. Budgets live in [3D asset
rules](../../frameworks/3d-asset-rules.md); this file is the method. The
modelling craft itself is in the Blender pack
(`skills/blender/three-d-modelling.md`, `three-d-materials.md`,
`three-d-lighting-camera.md`).

Verified: 2026-12-13. Built and run on 2026-12-13: every command and
number below was run with glTF Transform 4.5.1, meshoptimizer 1.3.0, draco3dgltf
1.5.9, ktx2-encoder 0.6.0 and sharp 0.35.6 on a procedural dish model
made for this test (about 8,800 triangles, two 1024 px textures); the
build script below is the one that ran. Chrome for Testing 158 loaded
every variant through three 0.187.0 with the console clean. Sizes of a
tiny model do not scale to a hero scene: repeat the table on the real
asset. [judgment]

## Modelling for the web

Decision rule: model what the camera will see, at the size it will see
it. Write the scene's budget first (starting point for a mid phone: hero
object 20,000 to 60,000 triangles, 100,000 on screen; no fixed
ceiling), then model and measure. [judgment]

1. Real-world scale, one unit a metre, origin at the base centre, +Y up
   (glTF is right-handed with +Y up and the front facing +Z). [S509]
2. Apply scale and rotation, delete hidden faces and anything under
   the table; mirror and array modifiers are applied at export.
   `Apply Modifiers` evaluates them. [S515]
3. One material per visible surface type; merge look-alikes. Every
   material is a draw call and a shader.
4. UVs without overlap for anything with a baked map; 2 to 4 pixels of
   padding per 1024 px so mips do not bleed. [judgment]
5. Name nodes and materials for the page code (`rice`, `paint`,
   `wheel_front`): the configurator and the menu find parts by name.
6. Normal maps are tangent space, +Y up; bake them in Cycles with the
   default space settings. [S515]

## Baking light and detail

Bake what never moves: ambient occlusion into the occlusion channel,
a light bake into base colour for background props, high-poly detail
into a normal map. The exporter reads a `glTF Material Output` node
group for a baked occlusion map, and glTF keeps occlusion in the red
channel so it can share one image with roughness and metal. [S515]
Default: one packed ORM image (occlusion red, roughness green, metal
blue) plus base colour plus normal. Depart to a fully baked, unlit
material (`KHR_materials_unlit`) for a distant set piece. [S515] Trap:
baking shadows of a moving object into a surface it will leave.

## Export settings (Blender glTF 2.0 add-on)

Export `glTF Binary (.glb)`, uncompressed, and compress in the build
step, not in Blender: the build is repeatable, versioned and measured;
a menu choice in Blender is not. [S515][judgment]

- Format: glTF Binary (.glb): one file, one request.
- Include: Cameras and Punctual Lights off; the page owns camera and
  lights. Custom Properties on only if the page reads them.
- Transform: +Y Up on, the glTF convention. [S515]
- Mesh: Apply Modifiers on, which exports the evaluated mesh [S515]; UVs
  and Normals on; Tangents only if a normal map is used.
- Scene Graph: GPU Instances on for repeated parts
  (`EXT_mesh_gpu_instancing`). [S515][S514]
- Material: Images is PNG, JPEG, WebP or None (there is no
  "Automatic" in the current exporter): PNG when quality decides,
  JPEG when size does, WebP only when no fallback is needed; an
  image in another format is converted at export, which costs
  time. [S515][S34017] See [codecs and texture modes](
  3d-compression-2026.md).
- Compression (Draco or Meshopt): off; the build does it.

Materials: the exporter reads the Principled BSDF and writes metal-rough
PBR plus extensions for clearcoat, sheen, transmission, volume and
others; transmission and volume are costly and unevenly supported, so
fake glass with a plain transparent material unless the object is the
hero. [S515] [judgment]

## The build step

`gltf-transform` (MIT) runs in the build. Its `optimize` command does
the common steps (prune, dedup, weld, flatten, join, instance, palette,
compress); `draco`, `meshopt`, `etc1s`, `uastc`, `webp`, `resize`,
`simplify` and `instance` are separate commands for control. [S508]
Have the build script inspect and validate the model before and
after (the converter's `inspect` and `validate` steps).

The script below is reference: the build written against the scripting
API. Read it, then write it into the workspace with `site_workspace`
(`act` = write); it is not run from here. It ran on the source model
and wrote three variants:

```js reference
// pipeline.mjs in.glb outDir  -> meshopt, draco and ktx2 variants
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import draco3d from 'draco3dgltf';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, resample, quantize, meshopt, draco,
  textureCompress } from '@gltf-transform/functions';
import { ktx2 } from 'ktx2-encoder/gltf-transform';

const [src, out] = process.argv.slice(2);
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
    'draco3d.encoder': await draco3d.createEncoderModule(),
    'draco3d.decoder': await draco3d.createDecoderModule() });
const decode = async (buf) => {            // pixels for the KTX2 encoder
  const { data, info } = await sharp(buf).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width,
    height: info.height };
};
const base = async () => {                 // shared first steps
  const doc = await io.read(src);
  await doc.transform(dedup(), prune(), weld(), resample());
  return doc;
};
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(1) + ' KB';
fs.mkdirSync(out, { recursive: true });
const jobs = {
  meshopt: async (d) => {                  // WebP textures, meshopt geometry
    await d.transform(textureCompress({ encoder: sharp,
      targetFormat: 'webp', resize: [1024, 1024] }));
    await d.transform(quantize(), meshopt({ encoder: MeshoptEncoder,
      level: 'high' })); },
  draco: async (d) => {
    await d.transform(textureCompress({ encoder: sharp,
      targetFormat: 'webp', resize: [1024, 1024] }), draco()); },
  ktx2: async (d) => {                     // ETC1S colour, mipmaps on
    await d.transform(ktx2({ isUASTC: false, generateMipmap: true,
      imageDecoder: decode }));
    await d.transform(quantize(), meshopt({ encoder: MeshoptEncoder,
      level: 'high' })); },
};
console.log('source', kb(src));
for (const [name, run] of Object.entries(jobs)) {
  const doc = await base(); await run(doc);
  const file = path.join(out, `${name}.glb`);
  await io.write(file, doc); console.log(name.padEnd(8), kb(file));
}
```

Measured on the test model (source 550.4 KB):

| Variant | Size | Load in page, median of 3 runs |
| --- | --- | --- |
| Meshopt geometry, WebP textures at 1024 | 63.6 KB | 18 ms |
| Draco geometry, WebP textures at 1024 | 31.2 KB | 39 ms |
| Meshopt geometry, KTX2 ETC1S textures with mips | 141.1 KB | 134 ms |

Each time includes the first start of that format's decoder (meshopt
is a small inline module, Draco and the Basis transcoder are WebAssembly),
so on a page that loads many models the later loads are faster.
[judgment, measured here]

Decision rules from these numbers and the format documents:

1. Geometry: Draco gives the smallest bytes for static meshes; meshopt
   decodes faster, filters well and also compresses animation. Pick
   Draco for a heavy static hero mesh on slow links, meshopt for
   everything animated or when time to interactive matters more than
   kilobytes; never both on one mesh. [S502][S513][S512][judgment]
2. Textures: KTX2 stays compressed in graphics memory, WebP and PNG do
   not. A 1024 by 1024 RGBA texture decodes to 4 MiB, 5.3 MiB with
   mips, against about 1.3 MiB transcoded to an 8-bit format.
   [judgment, arithmetic] On small smooth textures WebP was smaller on
   the wire than KTX2 in the table above, so choose KTX2 for GPU
   memory and decode, WebP for the wire, and decide per asset.
3. ETC1S for base colour and emissive, UASTC for normal and packed ORM
   maps, per the Khronos artist guide; promote a prominent colour map to
   UASTC when ETC1S shows blocks. [S218][S511]
4. Textures at 1024 for props, 2048 at most for a hero, power of two.
   Colour sRGB, data maps linear.
5. Loaders: the decoder for each form must be registered on the loader
   or the file fails: Draco, KTX2 (and `detectSupport(renderer)`), and
   the meshopt decoder. [S500][S501][S502]
6. Self-host decoder files (`draco`, `basis`) in the site. drei's
   `useGLTF` fetches Draco from a Google CDN unless you pass a path.
   [S507]

## Instancing and level of detail

Identical parts (bolts, chairs, tiles) are one mesh, many transforms:
`EXT_mesh_gpu_instancing`, `gltf-transform instance`, or
`InstancedMesh` in code. [S514][S508] Measured with 2,000 tori:
1,720 draw calls as separate meshes after frustum culling, 1 as an
instanced mesh. On a software rasteriser the frame rate did not follow
(5.8 against 4.5 frames a second) because it is triangle bound; the
gain is CPU time on a real GPU. [judgment, measured here]
`THREE.LOD` swaps meshes by camera distance: levels at 0, 15 and 35
units returned level 0 at 5, 1 at 25 and 2 at 60. Build LODs with
`gltf-transform simplify`, then check silhouettes by eye. [S508]

## Check before anything ships

Read `scripts/check-glb-budget.mjs` and apply its checks to the model:
it reads the header and the JSON chunk and fails on file size, texture bytes,
triangles, draw
calls, estimated GPU bytes, an image above 2048 px, an embedded camera
or light. It notes any material left on the glTF default of full metal,
which renders black without an environment. [S510]
Run on the variants above: all pass; the bike test model prints the
metal note.

## Traps

- `metallicFactor` defaults to 1. A material exported without one is a
  mirror and looks black on a page with no environment map. [S510]
  (Found here: green herbs rendered black until metal was set to 0.)
- Two 4096 maps for one prop (see asset rules).
- Compression chosen by feel; the table above is why you measure.
- A Blender-only material trick (procedural noise) exports as nothing:
  bake it to an image or rebuild it as a shader in the page.

## Fits and does not fit

Fits: Blender-made models going to a page. Does not fit: a model
that already arrives compressed and tuned from the client's supplier
(run the checker, change nothing), or scans over budget (simplify first).
Draco fits a heavy static hero on slow links, not animation; meshopt
fits animation and quick start, not the smallest file; KTX2 fits many or
large textures, not two small gradients. Say which and why.
