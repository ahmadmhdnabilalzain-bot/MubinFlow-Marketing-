# Bake, export, compress and load Blender products on the web

Verified: 2026-12-14

When you need X, read from the line of Y: commands are under
"Pipeline"; numbers under "Measured"; the viewer code under "Code
pattern". Modelling is in `cap-blender-model.md`.

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
The `blender-products-starter` is refused: bake and export only a
supplied, scanned or generated model.

## Technique

Bake ambient occlusion (AO) and a lightmap in Cycles onto one shared
UV atlas, export a GLB whose AO is a native glTF occlusion texture,
compress it with meshopt and webp (or Draco, or KTX2), and load it in
three.js under the studio look from `3d-studio-look.md`. Render a
Cycles still of each product at 2048 px as the poster, the Open Graph
image and the no-WebGL fallback. Starter:
`templates/blender-products-starter/` (copy it with `site_workspace`
act `seed`).

## Who uses it

Apple's Siri hero is stills: no canvas, 65 images, the phone as
separate pre-rendered layers [S39340]. Stripe Press ships a lit book
as a Draco glTF with KTX2 textures on one canvas [S39341]. The two
cover both ends of the recipe: a render for the cheap path, a
compressed model for the live path.

## Pipeline

Run each step by passing the starter's script files to `media_render`
(Blender runs there, never in the workspace), in this order:

1. `build.py <name>`: builds the product, writes the source scene and
   a first model.
2. `bake.py <name>`: bakes AO and the lightmap at 1024 px.
3. `export_baked.py <name>`: writes the model with AO as occlusion.
4. `stills.py <name>`: the 2048 px poster (80 samples is enough).

`site_workspace` write takes text only. Render the model with
`media_render` mode `model`, then bring it into `public/` with
`site_workspace` act `import`; do the same for the lightmap and
poster. No tool compresses a model afterwards: optimisation happens in
the export, by the texture size cap (1024 px, webp); the starter
already ships compact models, so re-run only for new products.

Bake setup (`bake.py`): `smart_project` (island margin 0.015) then
`pack_islands` over all baked parts at once, into a second UV layer
named `UVBake`. Every baked material gets an unconnected image node
holding the shared image, set active; Cycles bakes `AO` and then
`DIFFUSE` with `pass_filter {DIRECT, INDIRECT}` (no colour pass).
Glass, liquid, screens, lenses and emissive parts are not baked.

Native AO (`export_baked.py` in the starter): create a node group
named exactly `glTF Material Output` with one float input `Occlusion`; wire
`UV Map("UVBake") > Image(AO, Non-Color) > Separate Color (R) >
Occlusion`. The exporter then writes `occlusionTexture` with the
right `texCoord`. Without a texture that uses the layer, it drops the
UV set entirely.

## Code pattern

```js
const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'))
  .setKTX2Loader(new KTX2Loader().setTranscoderPath('/basis/')
    .detectSupport(renderer));
// AO arrives in the GLB. The lightmap has no glTF slot: load it and
// give it the channel the AO map was exported on (0 or 1 per mesh).
model.traverse((o) => {
  const m = o.material;
  if (!o.isMesh || !m?.aoMap) return;
  m.lightMap = lightByChannel[m.aoMap.channel]; // flipY false, sRGB
  m.lightMapIntensity = 0.6; m.aoMapIntensity = 1;
});
```

Per-material tuning after load (`src/lib/viewer.js: TUNE`): lantern
shade `emissiveIntensity` 0.9, phone screen `envMapIntensity` 0.25.
Frame the model by its box and the camera aspect (`frame()`): fit by
height or by width, whichever is larger, then lift the object below
the copy on portrait.

## Measured

Sizes in KB (raw = first export, png textures, no AO; baked = with AO,
png; then compressed, each with webp textures):

- Bottle: raw 517, baked 1,146, meshopt 201, Draco 159, KTX2 282.
- Lantern: raw 1,369, baked 2,017, meshopt 343, Draco 285, KTX2 377.
- Phone: raw 187, baked 996, meshopt 284, Draco 262, KTX2 244.

Plus one lightmap webp per product: 120, 25 and 123 KB. Meshopt is
the default here (one small decoder, no wasm) [judgment]; Draco came
out 10 to 20 percent smaller on all three, but its decoder is a 192 KB
wasm plus a 512 KB script (`public/draco`); KTX2 (ETC1S) was larger on disk for
two products but is GPU-compressed, so it saves memory, not bytes.
Faces per product: 13.5k, 10.8k and 3.1k.

Cycles on 4 CPU cores, Blender 5.3.1, 2048 x 1280 (gallery 2048 x
1152), 80 samples, denoiser on: bottle 193 s, lantern 227 s, phone
191 s, gallery of all three 169 s (CPU times; a GPU is faster). A
512 px preview at 24 samples takes 5 s: iterate there, render big
once. Bake at 1024 px, 64 samples: 80 to 200 seconds per product.

Raw against baked, side by side on one page (split 50%): the bake
is a modest, real gain. AO darkens the brass seams and the rim under
the lantern top; the lightmap puts a soft gradient on the paper label
and the phone back. At hero size it is subtle: the large win is the
file size (raw lantern 1.4 MB to 343 KB, a quarter) rather than the
look. Bake still earns its place on parts with creases and contact
points; it adds nothing to glass or screens.

## Failure it prevents

- A 1.4 MB model with png textures on a phone connection.
- Flat PBR with no contact darkening where parts meet.
- A model whose lightmap lands on the wrong UV set (black or smeared
  surface): read `aoMap.channel` per mesh, never assume 1.
- A black lightmap: metals have no diffuse, so zero `Metallic` for the
  bake pass only and restore it afterwards.

## Phone version and reduced motion

`detectTier()` returns `poster` for reduced motion, software
rendering and no WebGL: the page swaps the canvas for the 2048 px
Cycles still (`/posters/<name>.jpg`, 84 to 144 KB as jpeg, quality 90) and
loads no model. The low tier keeps the model, drops the reflective
floor, uses a 256 px contact shadow and fits the object by width.
Portrait layout stacks the lantern behind and the bottle and phone in
front at 0.82 scale (`src/main.js` in the starter).

## Pitfalls

- `toktx` was not available; the Basis encoder (`ktx2-encoder`, wasm,
  MIT) with `sharp` as image decoder made the KTX2 files [S39343].
  Meshopt writing needs its encoder registered first.
- No tool runs gltf-transform or gltfpack: size is set in the export
  (texture size cap), not afterwards.
- Shadow-catcher floor, not a real one, for seamless packshots; keep
  strip lights off the shadow pass or they cast long streaks.
- Tone map the stills with `Khronos PBR Neutral` to match three's
  `NeutralToneMapping`; AgX looked flat grey beside the web viewer.
- A flat glass screen turns a strip light into a white wash: leave
  strips out of the phone shot and give the screen a low specular.
- A radial glow made from Generated coordinates on a flat plane read
  black: the plane's z sits at 0.5, so measure the distance to
  (0.5, 0.5, 0.5). The warm pool under the lantern is that disc, and
  it is what stops the dark scene floating (`stills.py: glow_pool`).
- Match the web scene to the still: the lantern is an evening scene
  in both (dark backdrop, environment 0.3, lamps at a quarter).
- Portrait posters: crop to the lower 68 percent and fade the top into
  the page so the copy never sits on the object (`viewer.css`).
- Do not commit intermediates: png bake maps and `*.baked.glb` are
  regenerated; keep the .blend sources and the final GLBs.

## Sources

[S39340] Apple Siri page. [S39341] Stripe Press. [S39342] bpy.
[S39343] glTF-Transform CLI. [S39212] three.js GLTFLoader.
