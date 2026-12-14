// Build-time asset streaming prep: glTF -> meshopt geometry + KTX2
// textures in one .glb, in two sizes (full and phone).
// node tools/optimise.mjs
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRTextureBasisu,
  KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, prune, weld, quantize, meshopt, textureCompress,
  resample } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { ktx2 } from 'ktx2-encoder/gltf-transform';
import sharp from 'sharp';
import { statSync, mkdirSync } from 'node:fs';

const SRC = 'public/models/camera/Camera_01_1k.gltf';
const OUT = 'public/models/camera-opt';
mkdirSync(OUT, { recursive: true });

const decode = async (buf) => {
  const { data, info } = await sharp(buf).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width,
    height: info.height };
};

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRTextureBasisu,
    KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

// ETC1S wrecks packed metal/roughness (lens went cream) and normals
// (blocks on leather): those use UASTC + zstd + RDO. Colour is safe in
// ETC1S at a fifth the size. Colour spaces must match the slot.
const enc = { generateMipmap: true, imageDecoder: decode,
  needSupercompression: true, enableRDO: true, rdoQualityLevel: 2 };
const data = { ...enc, isUASTC: true, isPerceptual: false,
  isSetKTX2SRGBTransferFunc: false };

async function build(name, resize) {
  const doc = await io.read(SRC);
  await doc.transform(dedup(), prune(), weld(), resample(),
    quantize({ quantizePosition: 14, quantizeNormal: 10,
      quantizeTexcoord: 12 }),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  for (const [pattern, size] of resize) {
    await doc.transform(textureCompress({ encoder: sharp, pattern,
      resize: [size, size] }));
  }
  await doc.transform(
    ktx2({ ...data, slots: /normal/, isNormalMap: true }),
    ktx2({ ...data, slots: /metallic|occlusion/ }),
    ktx2({ ...enc, isUASTC: false, enableRDO: false, qualityLevel: 170,
      isPerceptual: true, isSetKTX2SRGBTransferFunc: true }));
  await io.write(`${OUT}/${name}.glb`, doc);
  console.log(name, (statSync(`${OUT}/${name}.glb`).size / 1024)
    .toFixed(0), 'KB');
}

// Lens and strap fill little of the frame: 512 px is enough.
await build('camera', [[/lens|strap/, 512]]);
await build('camera-512', [[/./, 512]]);
