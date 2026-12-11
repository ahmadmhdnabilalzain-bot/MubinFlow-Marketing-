# 3D asset rules for a live page

Use when a model, a texture or an environment will be loaded by a
website, whoever made it. Memory, not download size, is what kills
phones; the rules below aim at both.

Verified: 2026-12-11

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
5. **Texture sizes**: power of two, 2048 on a side at most, 1024 for
   background items. Colour in sRGB, data maps linear. One packed
   occlusion-roughness-metalness map where the pipeline allows.
6. **One model, reused.** A hero object is loaded once and reused for
   every state (turn, colour, section). Instance repeated parts;
   swap materials, never load a second file for a colour. Clone with
   shared geometry.
7. **Budgets for a hero scene on a mid phone** [judgment, measured in
   the build]: model 1.5 MB or less after compression; textures 4 MB
   or less on the wire; 100,000 triangles or fewer on screen; 30 draw
   calls or fewer; one environment of 256 KB to 1 MB or a procedural
   light; GPU memory about 150 MB or less.
8. **Dispose on leave.** Geometry, materials and textures are
   disposed when the scene unmounts; a scene that grows on each visit
   is killed by the browser.
9. **Licence on every asset.** Model, texture, environment and font
   have their origin and licence written in the hand-off. A CC0
   pack is used only after the owner allows it. Client-made or
   team-made assets carry no such question. [judgment]

## The build step

Run `@gltf-transform/cli` (MIT) in the build, never by hand on the
client's file: prune, dedupe, resize textures, apply Draco or meshopt,
convert to KTX2 (it calls the `toktx` tool; read that tool's licence
in the build: Apache-2.0 per project [unverified]). [S212]
Keep the source `.blend` and the PNG sources. Done when the build
prints before and after sizes and every line is inside budget.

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
