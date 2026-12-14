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

## Meshopt: two names, one decision

| Item | EXT_meshopt_compression | KHR_meshopt_compression |
|---|---|---|
| Khronos status, 2026-12-14 | Complete, Ratified | Release Candidate |
| First three.js tag that reads it | r122 | r183 |
| Bitstream header byte | `0xa0` (version 0) | `0xa1` (version 1) or `0xa0` |
| Filters | NONE, OCTAHEDRAL, QUATERNION, EXPONENTIAL | those plus COLOR |
| Modes | ATTRIBUTES, TRIANGLES, INDICES | the same |

[S39100][S39101][S39102]

- Version 0 in the KHR extension is byte for byte the EXT bitstream;
  version 1 adds control modes and channel modes for a better ratio.
  The KHR extension may not share a buffer view or a buffer with the
  EXT one. [S39100]
- three.js: the decoder bundled at r182 is built from meshoptimizer
  0.22; from r183 it is built from 1.0 and has the colour filter
  (1.1 at r187). A viewer older than r183 fails on a KHR file; the
  0.187.0 package reads both. [S39102][S39103][S34020]
- gltfpack writes EXT with `-c` or `-cc` and KHR with `-ce khr` or
  `-cz`. [S39112]

Decide in this order (worked case below):
1. Name the oldest viewer that must open the file: its three.js tag
   (or other loader) and its decoder build.
2. Below r183, or any loader not confirmed for KHR: deliver EXT.
   Never ship KHR on a "should work".
3. At r183 or later on every viewer and a measured gain: KHR with
   version 1, only if the client accepts in writing that a Release
   Candidate may still change; otherwise EXT.
4. Never both extensions in one file; never one buffer view for both.
5. Re-read the Khronos status when the build is made. Ratified moves
   the default to KHR; the loader row in step 1 still decides.

Worked case: a configurator pinned to three r160 and a marketing page
on r187 share one file. Step 1 gives r160, step 2 gives EXT. The
file is built once as EXT; the r187 page reads it without change.

- Filters (mode 0, attributes only): octahedral for normals and
  tangents in 4 or 8 bytes; quaternion for rotations in 8 bytes;
  exponential for floats in 4 bytes; colour (KHR only) in 4 or 8
  bytes. Triangle and index modes take no filter. `byteStride` of
  attribute data must divide by 4 and be 4 to 256. [S39100][S34011]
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

## KTX2 at run time: what each Basis mode becomes

three.js r187 `KTX2Loader` picks the first supported target in this
order; the choice is per device, so one file gives different GPU
formats on a phone and a desktop. [S39104]

| Order | ETC1S (colour) | UASTC (detail, non-colour) |
|---|---|---|
| 1 | ETC2 (RGB, or RGBA with alpha) | ASTC 4x4 |
| 2 | ETC1 | BC7 (BPTC) |
| 3 | BC7 (BPTC) | ETC2 |
| 4 | BC1 / BC3 (S3TC) | ETC1 |
| 5 | PVRTC (power of two only) | BC1 / BC3 |
| last | RGBA32, uncompressed | RGBA32, uncompressed |

- Phones: current Apple and most Android GPUs report ASTC and ETC2,
  so ETC1S colour maps become ETC2 and UASTC maps become ASTC.
  Desktops usually report BC7 and S3TC only, so both modes become
  BC7 (ETC1S falls to BC7 as it has no ETC2). [S39104][judgment]
- ETC1S is never sent to ASTC by this loader (priority infinite).
  [S39104]
- Non-colour data (normal, packed occlusion-roughness-metalness):
  Khronos says an engine should transcode UASTC non-colour data to
  uncompressed RGBA when ASTC or BC7 is missing, to avoid artefacts.
  The r187 loader has no non-colour test in its choice, so a UASTC
  normal map on an ETC2-only device is transcoded to ETC2. Check that
  case on the oldest phone; if it bands, ship that map as PNG or JPEG
  beside the KTX2. [S39105][S39104][judgment]
- Uncompressed RGBA32 is 4 bytes a pixel in memory: 1024 x 1024 is
  4 MiB, 5.3 MiB with mips; a block format is about a quarter or
  less of that. [S34016][judgment, arithmetic]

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
