// Spring-rotated bevelled books (the Stripe Press pattern).
import { Group, Vector3 } from 'three';
import { fitObject } from '../lib/fit.js';
import { studio } from '../lib/scene-kit.js';
import { materialSet, PALETTE } from '../lib/materials.js';
import { makeBook, EMBLEM } from '../lib/objects.js';
import { ground } from '../lib/hero.js';
import { Spring } from '../lib/timeline.js';
import { note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows } = s;
const base = materialSet();
const tints = [PALETTE.blue, '#c8452b', '#1f6f54'];
const books = tints.map((c, i) => {
  const m = { ...base, blue: base.blue.clone() };
  m.blue.color.set(c);
  const b = makeBook(m, EMBLEM);
  b.position.x = (i - 1) * 2.4;
  scene.add(b);
  return { b, ry: new Spring(0, 70, 11), rx: new Spring(0, 70, 11) };
});
books.forEach(({ b }) => ground(b));
// Fit the row into the band under the copy block so text never meets a book.
const row = new Group();
books.forEach(({ b }) => row.add(b));
scene.add(row);
function layout() {
  const copy = document.querySelector('.copy').getBoundingClientRect();
  const top = 1 - 2 * (copy.bottom + 24) / innerHeight;
  const gap = camera.aspect < 1 ? 2.0 : 2.4;
  books.forEach(({ b }, i) => { b.position.x = (i - 1) * gap; });
  fitObject(camera, row, new Vector3(0, 1.2, 0), new Vector3(0, 0.25, 1)
    .normalize(), { margin: 0.1, band: [-0.92, top] });
}
layout();
addEventListener('resize', layout);
const ptr = { x: 0.35, y: 0 };
addEventListener('pointermove', (e) => {
  ptr.x = (e.clientX / innerWidth) * 2 - 1;
  ptr.y = (e.clientY / innerHeight) * 2 - 1;
});
let last = performance.now(), n = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  books.forEach((k, i) => {
    // Each book leans toward the pointer; nearer books lean further.
    const near = 1 - Math.min(1, Math.abs(ptr.x * 2 - (i - 1)) / 2);
    k.ry.target = -0.3 + ptr.x * 0.9 * near;
    k.rx.target = ptr.y * 0.25 * near;
    k.b.rotation.y = k.ry.step(dt);
    k.b.rotation.x = k.rx.step(dt);
  });
  shadows.render(scene);
  renderer.render(scene, camera);
  if (++n === 3) window.__ready = true;
  note('spring: stiffness 70, damping 11');
});
