# Open glTF assets: load, normalise, record the licence

Verified: 2026-12-14

## Technique

A thing on the page is a glTF with a record: the client's own, a
generated or scanned one, or an openly licensed one. Load, normalise
size and position, set anisotropy, and write the licence next to the
file. Demo: `04-gltf`.

## Who uses it

Lusion's astronaut tunnel loads base, normal and packed ARM textures
as webp [S39216]; the same texture split works in glTF.

## Minimal code

```js
const gltf = await new GLTFLoader().loadAsync(url);
const model = gltf.scene;
const size = new Box3().setFromObject(model).getSize(new Vector3());
model.scale.setScalar(2.2 / size.y); // height 2.2 units
model.updateMatrixWorld(true);
const b = new Box3().setFromObject(model);
model.position.set(-(b.max.x + b.min.x) / 2, -b.min.y,
  -(b.max.z + b.min.z) / 2);
model.traverse((o) => {
  if (!o.isMesh) return;
  for (const t of [o.material.map, o.material.normalMap]) {
    if (t) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
});
```

## Settings that matter

- Asset used: Poly Haven Camera_01, 1k textures, 26,987 triangles,
  about 2.4 MB in total, CC0 [S39211][S39221]. HDRI studio_small_09
  1k, CC0. A CC0 pack may be used freely when its licence file is kept
  with it.
- Record: source URL, author, licence, retrieval date, in a
  `LICENCE.txt` beside the model, in the workspace.
- Textures: base colour is sRGB (the loader sets it); normal and ARM
  stay linear.
- Ship Draco or Meshopt and KTX2 for production: the pack's
  `frameworks/3d-asset-rules.md` has the rules; the lab keeps plain
  jpg for readability.

## Failure it prevents

An unlicensed or unattributed asset; a model that is 3 m tall in one
scene and 3 mm in the next; a model off the floor.

## Phone version

Use the 1k texture set at most; drop to 512 px or KTX2 on the low
tier. Keep one model in view.

## Sources

[S39211] Poly Haven licence. [S39221] Poly Haven files. [S39212]
three.js GLTFLoader. [S39216] Lusion.
