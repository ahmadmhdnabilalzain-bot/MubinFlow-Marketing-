# 3D on the web in 2026: codecs, texture modes, versions

Read 2026-12-14 from the Khronos extension pages, the Blender
exporter documentation and the npm registry. Read this before
choosing a codec or an export setting; the measured sizes are in
[glTF pipeline](3d-gltf-pipeline.md).

## Extension status today

| Extension | Status | Use |
|---|---|---|
| KHR_draco_mesh_compression | Ratified | smallest static mesh |
| EXT_meshopt_compression | Ratified | animation, fast decode |
| KHR_meshopt_compression | Release Candidate | do not ship yet |
| KHR_mesh_quantization | Ratified | smaller integer attributes |
| KHR_texture_basisu | Ratified | GPU-compressed textures |
| EXT_texture_webp | Ratified | smaller textures on the wire |
| EXT_mesh_gpu_instancing | Ratified | repeated parts |

[S34010][S34011][S34012][S34013][S34014][S34015][S34021]

## Meshopt: EXT today, KHR when ratified

- `KHR_meshopt_compression` is a Release Candidate. It keeps the
  EXT bitstream as version 0 and adds version 1 (better ratio) and
  a colour filter. It may not sit on the same buffer view or buffer
  as `EXT_meshopt_compression`. [S34012]
- Rule: deliver `EXT_meshopt_compression` until the KHR page says
  ratified and the client's viewer reads it. three.js 0.187.0 reads
  both; the Blender exporter offers a choice of either. Never mix
  the two in one file. [S34012][S34017][S34020][judgment]
- Filters (mode 0, attributes only): octahedral for normals and
  tangents in 4 or 8 bytes; quaternion for rotations in 8 bytes;
  exponential for floats in 4 bytes; colour (KHR only) in 4 or 8
  bytes. Triangle and index modes take no filter. `byteStride` of
  attribute data must divide by 4 and be 256 or less. [S34011][S34012]
- A file that must have no uncompressed copy uses a placeholder
  buffer of the full uncompressed length (a `byteLength` only),
  at index 1 or above in a GLB. [S34011]
- Decode speed: about 1 GB a second with WebAssembly SIMD, and the
  output still compresses under gzip or Brotli, so serve the file
  with transfer compression on. [S34011]

## Draco rules

- Applies to `TRIANGLES` and `TRIANGLE_STRIP` primitives only. With
  no uncompressed copy, list the extension in `extensionsRequired`
  as well as `extensionsUsed`. [S34013]
- Draco compresses mesh primitives, not animation keyframes; use
  meshopt for animated files. [S34013][judgment]
- Blender exports Draco with level, and quantisation bits for
  position, normal, texture coordinate, colour and generic data;
  higher bits keep detail and cost bytes. [S34017]

## Textures: formats and what the extension allows

- `KHR_texture_basisu` allows two Basis Universal forms inside KTX
  v2: ETC1S with BasisLZ, and UASTC (LDR 4x4) with optional
  Zstandard. Basis Universal 2.5 also has UASTC HDR, ASTC HDR 6x6
  and XUASTC LDR 4x4 to 12x12, but the glTF extension does not list
  them: it allows only the two named forms. [S34010][S34018]
- Size rule is not power of two: pixel width and height must be
  multiples of 4, with a full mip pyramid when the sampler minifies
  or has none. Power of two stays the default for older engines.
  [S34010][judgment]
- With no PNG or JPEG fallback, add the extension to both
  `extensionsUsed` and `extensionsRequired` and omit `source`.
  [S34010]
- Which mode: ETC1S for colour and emissive maps (flat areas,
  smallest); UASTC for normal maps and packed occlusion-roughness-
  metalness maps, and any detailed colour map with blocking.
  Colour maps are sRGB; normal and packed maps are linear: in
  `toktx`, `--assign_oetf linear --assign_primaries none`. A
  UASTC normal map at higher quality (quality 4, RDO 0.25) was the
  Khronos choice. [S34016]
- Khronos on WebP: the smallest file and a fast download but not
  compressed in memory; a noisy normal map is better kept as JPEG
  or PNG. KTX is the fastest to load and smallest in memory but its
  download may be larger. Choose per asset. [S34016][S34015]
- Texture budget in memory: 1024 x 1024 RGBA decodes to 4 MiB, 5.3
  MiB with mips; KTX2 transcoded to a GPU block format is about
  1.3 MiB. [S34016][judgment, arithmetic]

## Blender exporter: image format (corrects older advice)

The current exporter's Images option is PNG, JPEG, WebP or None;
there is no "Automatic". [S34017]

1. Images: the page calls PNG lossless and generally preferred, and
   JPEG possibly better for web pages because it is smaller; WebP
   writes all textures as WebP with no PNG or JPEG fallback, so use
   it only when the viewer reads `EXT_texture_webp`. [S34017]
2. Image quality applies to JPEG and WebP only. [S34017]
3. Create Compressed Images adds WebP or KTX copies beside each
   texture, with a PNG fallback option for WebP. Treat KTX output
   from the exporter as a draft: encode the final set in the build
   with the modes above. [S34017][judgment]
4. A texture in another format is converted at export, which costs
   time. A metal-rough map not in the glTF channel layout (metal in
   blue, roughness in green) is rebuilt at export, also slower.
   [S34017]
5. Compression in the exporter (Draco, or meshopt with the EXT or
   KHR choice) stays off if the build compresses after. [judgment]

## Versions on the registry (2026-12-14)

| Tool | Version |
|---|---|
| three | 0.187.0 |
| meshoptimizer | 1.3.0 |
| draco3d | 1.5.9 |
| glTF Transform CLI | 4.5.1 |
| ktx2-encoder | 0.6.0 |
| Basis Universal (README) | v2.5 |

[S34018][S34019] Pin the exact versions in the project; the loader
and the encoder must come from releases that agree on the extension
they write. [judgment]

## Other ratified extensions worth knowing

- `EXT_mesh_gpu_instancing`: repeated parts as one draw, with
  translation, rotation and scale accessors; meshopt compresses
  them. [S34021][S34011]
- `KHR_gaussian_splatting` is ratified and the Blender exporter now
  lists it for import; treat splat scenes as heavy and viewer-led,
  never a default hero. [S34021][S34017][judgment]
