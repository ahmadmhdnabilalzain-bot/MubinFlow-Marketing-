# 3D: Many copies of one model

## D15. Many copies: instancing
One model in many places for one draw call per material:
```js
const inst = new THREE.InstancedMesh(o.geometry, o.material, n);
places.forEach(([x,y,z,r], i) => {
  m4.compose(pos.set(x,y,z), q.setFromAxisAngle(up, r), one)
    .multiply(o.matrixWorld);             // keep the part's own place
  inst.setMatrixAt(i, m4);
});
```
Do this for every mesh of the model after `updateMatrixWorld(true)`.
Ran: 8 lanterns of 5 parts in 11 draw calls with shadows.
