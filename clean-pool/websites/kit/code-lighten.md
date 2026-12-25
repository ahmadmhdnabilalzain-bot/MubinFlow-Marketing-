# Lighten the fetched materials before a page ships them

The 3D budget is 2.5 MB as sent (`../3d/budget.md`). As fetched, a light map
is 1.5 to 1.7 MB, the travertine 1.5 MB and the chair 2.7 MB. Lightened as
below, each was 0.5 MB, 0.07 MB and 0.36 MB, and the three moments looked
the same at 1440 and 390. Run the scripts two folders below the root.

    node slim-light.mjs full.hdr fetched/hdri/NAME.hdr
    node --import tsx slim-model.mjs full.gltf fetched/chair.glb
    ffmpeg -i Color.jpg -q:v 6 out.jpg
    ffmpeg -i NormalGL.jpg -vf scale=512:512 -q:v 5 out.jpg   # Roughness too

Do not shrink a light map with ffmpeg: ours came out darker.

```js slim-light.mjs
// halves an HDR light map twice (1k to 256 wide), keeping its brightness
import fs from 'node:fs';
import { HDRLoader }
  from '../../packages/site-kit/node_modules/three/examples/jsm/loaders/HDRLoader.js';
const [from, to] = process.argv.slice(2);
const file = fs.readFileSync(from);
const loader = new HDRLoader().setDataType(1015); // 32-bit floats
const { data, width, height } = loader.parse(file.buffer.slice(
  file.byteOffset, file.byteOffset + file.length));
const step = width / 512, w = width / step, h = height / step;
const out = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const sum = [0, 0, 0];
  for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
    const at = ((y * step + j) * width + x * step + i) * 4;
    for (let c = 0; c < 3; c++) sum[c] += data[at + c] / step ** 2;
  }
  const top = Math.max(...sum), at = (y * w + x) * 4;
  if (top < 1e-32) continue;
  const e = Math.floor(Math.log2(top)) + 1, k = 256 / 2 ** e;
  out.set([sum[0] * k, sum[1] * k, sum[2] * k, e + 128], at);
}
fs.writeFileSync(to, Buffer.concat([Buffer.from(
  `#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`), out]));
```

```js slim-model.mjs
// packs a glTF for the web: meshopt for the shape, WebP for its pictures
import fs from 'node:fs';
import { makeIO, optimise }
  from '../../packages/asset-pipe/src/index.ts';
const [from, to] = process.argv.slice(2);
const io = await makeIO();
const raw = await io.writeBinary(await io.read(from));
const out = await optimise(raw, { compression: 'meshopt', textures: 'webp' });
fs.writeFileSync(to, out.glb ?? out.bytes);
```
