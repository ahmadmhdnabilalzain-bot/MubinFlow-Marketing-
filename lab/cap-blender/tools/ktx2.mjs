// KTX2 (Basis) variant: baked GLB -> ktx2 textures -> meshopt.
// node tools/ktx2.mjs [bottle lantern phone]   (toktx is not needed)
import fs from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune } from '@gltf-transform/functions';
import { ktx2 } from 'ktx2-encoder/gltf-transform';
import { MeshoptEncoder } from 'meshoptimizer';

const dir = 'public/models';
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : ['bottle', 'lantern', 'phone'];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const imageDecoder = async (buf) => {
  const { data, info } = await sharp(buf).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width,
    height: info.height };
};
await MeshoptEncoder.ready;
io.registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const sizes = JSON.parse(fs.readFileSync('public/sizes.json', 'utf8'));
for (const n of names) {
  const doc = await io.read(`${dir}/${n}.baked.glb`);
  await doc.transform(dedup(), prune(),
    ktx2({ isUASTC: false, generateMipmap: true, imageDecoder }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${dir}/${n}.ktx2.glb`, doc);
  const row = sizes.find((s) => s.name === n);
  row.ktx2 = fs.statSync(`${dir}/${n}.ktx2.glb`).size;
  console.log(n, 'ktx2 + meshopt', row.ktx2, 'vs webp', row.meshopt);
}
fs.writeFileSync('public/sizes.json', JSON.stringify(sizes, null, 1));
