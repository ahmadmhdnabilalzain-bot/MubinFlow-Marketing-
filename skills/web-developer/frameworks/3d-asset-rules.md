# 3D asset rules for a live page

Use when a model, a texture or an environment will be loaded by a
website, whoever made it. Memory, not download size, is what kills
phones; the rules below aim at both.

Verified: 2026-12-14

## The rules

1. **Bake the lighting.** Light and shadow are baked into the texture
   in Blender where the object is still; keep at most one real light
   and a small environment map for reflections. Real-time shadows and
   many lights are the main frame-rate cost on a phone. [judgment]
2. **glTF 2.0 binary (.glb) is the delivery format.** One file, named
   nodes, metres, Y up, origin at the base centre, scale 1 equals
   1 m, PBR materials (base colour, metallic-roughness, normal,
   occlusion), no embedded lights or cameras. [judgment]
3. **Compress geometry with Draco or meshopt**, not both on one mesh.
   They shrink different data; test both on the real model and keep
   the smaller file that decodes fast. One public sample: 5.03 MB
   source, 3.29 MB with Draco, 3.40 MB with meshopt: illustrative
   only. [judgment]
4. **Textures in KTX2.** ETC1S for base colour and emissive (small);
   UASTC for normal, occlusion-roughness-metalness and packed data
   maps (larger, higher quality). The Khronos artist guide gives this
   split. [S218] KTX2 stays compressed in graphics memory; a
   2048 by 2048 PNG decodes to about 16 MB of raw RGBA (2048 x 2048
   x 4 bytes), a compressed copy a fraction of that. [judgment,
   arithmetic]
   The `ar-viewer` build unpacks a Draco or meshopt .glb and refuses
   KTX2; every other model is compressed as in 3 and 4. [judgment]
5. **Texture sizes**: power of two, 2048 on a side at most, 1024 for
   background items. Colour in sRGB, data maps linear. One packed
   occlusion-roughness-metalness map where the pipeline allows.
6. **One model, reused.** A hero object is loaded once and reused for
   every state (turn, colour, section). Instance repeated parts;
   swap materials, never load a second file for a colour. Clone with
   shared geometry.
7. **Starting points for one mid-phone hero object** [judgment,
   measured in the build]: model 1.5 MB after compression; textures
   4 MB on the wire; 100,000 triangles on screen; 30 draw calls; one
   environment of 256 KB to 1 MB or a procedural light; GPU memory about
   150 MB. There is no fixed ceiling on a scene: the concept writes a
   budget per scene, it is measured, and the model loads after the first
   words, with a poster.
   `scripts/check-glb-budget.mjs model.glb --budget scene.json` checks
   a file against that budget; the agent has no shell to run it.
8. **Dispose on leave.** Geometry, materials and textures are
   disposed when the scene unmounts; a scene that grows on each visit
   is killed by the browser.
9. **Licence on every asset.** Model, texture, environment and font
   have their origin and licence written in the hand-off. A CC0
   pack may be used freely when its licence file is kept with it. Client-made or
   team-made assets need no licence file. [judgment]

10. **UVs for the web.** Every baked map sits on its own non-overlapping
    UV layout (shared islands for tiled materials only); islands keep
    the same texel density across the object, so a large part is not
    blurry beside a small one; leave a few pixels of padding so
    compression does not bleed colour across seams. [judgment]
11. **Load in stages.** Show the poster first, then a low-resolution
    model (a small mesh and 512 px textures), then swap to the full one
    when the connection and tier allow; never block the first paint on
    the model. The poster stays if the model fails. See
    [3D poster fallback](../library/craft/3d-poster-fallback.md).
    [judgment]

## The build step

Run `@gltf-transform/cli` (MIT) in the build, never by hand on the
client's file: prune, dedupe, resize textures, apply Draco or meshopt,
convert to KTX2 (it calls the `toktx` tool; read that tool's licence
in the build: Apache-2.0 per project [unverified]). [S212]
Keep the source `.blend` and the PNG sources. Done when the build
prints before and after sizes and every line is inside budget.

### The commands, from the tool's own reference

`@gltf-transform/cli` 4.5.0 lists these commands: `inspect`,
`validate`, `optimize`, `draco`, `meshopt`, `weld`, `reorder`,
`resize`, `etc1s`, `uastc`, `webp`. [S12306] Method, in order. The agent has no
shell: these are the converter's
steps, written into the build script in the workspace (see
[the glTF pipeline](../library/w1/3d-gltf-pipeline.md)) and run by
the workspace build:

1. `gltf-transform inspect model.glb` first. Its report says whether
   the scene is geometry-heavy, texture-heavy or has too many draw
   calls, so you fix the real cost and not a guess.
2. `gltf-transform validate model.glb`: stop on any error.
3. One step: `gltf-transform optimize in.glb out.glb --compress draco
   --texture-compress webp`. The vendor says the defaults may not suit
   every scene and lists `optimize -h` for the options. [S12306]
4. For a hero scene, run the steps one at a time instead (`weld`,
   `resize`, then `draco` or `meshopt`, then `uastc` for data maps and
   `etc1s` for colour), so each saving is visible and each loss can be
   judged by eye. Run `inspect` again and write both reports into the
   hand-off.

Trap: WebP textures shrink the download but not the memory use: the
GPU holds them decompressed, while KTX2 stays compressed there. A
model that downloads fast and still crashes a phone has WebP textures.
[judgment] Trap: Draco decodes in a worker at load; on a weak phone the
decode can cost more time than the bytes saved, so time both on a
real mid-range handset when one is available, and say when it was an
emulated run. [judgment]

## Choosing

- **Draco**: a still, high-polygon product model whose geometry bytes
  dominate. Does not fit animated skinned models; meshopt handles
  animation data too, and decodes quickly. [S12306]
- **Meshopt**: models with animation or morph targets, many small
  parts, or a need to start fast. Near alternative Draco: smaller on
  some static meshes, so test both and keep the smaller file.
- **KTX2 (ETC1S for colour, UASTC for data maps)**: any scene whose
  GPU memory matters, which is every phone scene. Near alternative
  WebP: fine for a flat plane or a background image, wrong for the
  textures of a 3D model. [S218][S12306]
- **Bake and one light**: a product on a plain stage, a menu dish, a
  vehicle in a studio. Does not fit a scene the visitor walks
  through, where baked light breaks as the camera moves; there use
  light probes and a small number of lights, and accept the cost.
- **One model, swapped materials**: colour and trim options. Does
  not fit a configurator whose options change the shape (wheels,
  roof): load those as separate small parts, never a second whole
  model. [judgment]

## Free checks before the model is accepted

Run the scene kit's model check (non-manifold edges, flipped normals,
unapplied scale, missing or oversized textures, polygon count and
file size against the budget above) before the model is compressed
or any paid render starts; each finding names its fix. A model that
fails goes back to the maker with the list, never forward.

## Asking the team for a model

One row on the media sheet: purpose, section, source material and its
licence, where it is used, deadline, owner, fallback if late. Ask the
generation-specialist (Blender route) for the model and a turntable
render for approval. A real product is built from the client's data,
never invented. Done when the file opens on staging. [judgment]

## Failure modes

- A 30 MB model "because it is the artist's file". Catch: the budget
  line before it reaches the page.
- Two 4096 textures for one prop. Catch: the texture size rule.
- A second model file for each colour option. Catch: rule 6.
