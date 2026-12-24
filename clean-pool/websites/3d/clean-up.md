# 3D: Freeing graphics memory

## D20. Clean up
```js
scene.traverse(o => { o.geometry?.dispose();
  for (const m of [o.material].flat().filter(Boolean)) {
    for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
    m.dispose(); } });
scene.environment?.dispose(); renderer.dispose();
```
Ran: `renderer.info.memory` went to 0 geometries and 0 textures. Also
remove listeners, observers and any composer (`composer.dispose()`), or
a single-page site leaks a scene at each visit.
