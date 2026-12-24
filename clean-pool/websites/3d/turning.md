# 3D: Turning by hand and picking a part

## D11. Picking and turning by hand
The turn with weight is M6 (`../motion/by-hand.md`); use it. In 3D it is
`holder.rotation.y += dx * .008`, with `touch-action:pan-y`, the same cap
and decay, and arrow keys on the focused canvas. Picking adds:
```js
const ray = new THREE.Raycaster(), at = new THREE.Vector2();
const names = { Camera_01: 'Body and lens', Camera_01_strap: 'Strap' };
function pick(e) {
  const r = canvas.getBoundingClientRect();
  at.set((e.clientX - r.left) / r.width * 2 - 1,
    -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(at, camera);
  let o = ray.intersectObject(holder, true)[0]?.object;
  while (o && !names[o.name]) o = o.parent;   // part has child meshes
  say(o ? names[o.name] : 'Drag to turn');
}
```
Offer the same parts as real buttons: hover is not on a phone (B29).

Keys, on the focused canvas (`tabindex="0"`):
```js
canvas.onkeydown = e => {
  const k = { ArrowLeft: -.25, ArrowRight: .25 }[e.key];
  if (k) { e.preventDefault(); holder.rotation.y += k; ask(); }
};
```
