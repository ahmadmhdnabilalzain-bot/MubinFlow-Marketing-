# Preparing a 3D model for the web

Road: our `asset-pipe`. It takes a binary glTF, removes what is unused
and compresses it. In our run a 53 KB bottle became 12 KB with meshopt and
8 KB with draco (draco also dropped 61 of 1664 triangles). Use meshopt: the
loader needs `MeshoptDecoder` to read it (`../3d/models.md`). Run `node --import tsx
model-make.js`; put the client's own `.glb` bytes where `raw` is.
The path to `packages/` assumes a folder two levels below the repository root.

```js model-make.js
// make, prepare and measure a model: our asset-pipe
import { makeBottle, exportGlb, optimise, measure, makeIO }
  from '../../packages/asset-pipe/src/index.ts';
const raw = await exportGlb(makeBottle({ segments: 64 }));
for (const compression of ['meshopt', 'draco']) {
  const out = await optimise(raw, { compression, textures: 'keep' });
  const bytes = out.glb ?? out.bytes;
  const m = measure(await (await makeIO()).readBinary(bytes), bytes.length);
  console.log(compression, raw.length, '->', bytes.length, JSON.stringify(m));
}
```
