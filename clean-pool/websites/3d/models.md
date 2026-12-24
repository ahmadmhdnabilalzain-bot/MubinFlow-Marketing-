# 3D: GLB models: loading and compression

## D7. GLB: load and compress
```js
const ktx2 = new KTX2Loader()
  .setTranscoderPath('three/examples/jsm/libs/basis/')
  .detectSupport(renderer);             // only if textures are KTX2
const gltf = await new GLTFLoader().setKTX2Loader(ktx2)
  .setMeshoptDecoder(MeshoptDecoder)    // only if meshopt
  .loadAsync('model.glb', e => { /* e.loaded / e.total */ });
ktx2.dispose();
```
The loader names the missing decoder in its error. Measured on our files:

| Lantern, same model | Bytes |
|---|---|
| raw | 1,402,244 |
| meshopt + WebP | 350,784 |
| Draco + WebP | 291,356 |
| meshopt + KTX2 | 385,780 |

Choose meshopt + WebP by default: small and no decoder files to host.
Draco is a little smaller and needs `DRACOLoader` and its decoder files.
KTX2 stays compressed in graphics memory, so use it for large textures on
phones; its transcoder is another 260 KB gzipped. Offer a phone file with
smaller textures (our camera: 3.0 MB full, 1.6 MB at 512).
