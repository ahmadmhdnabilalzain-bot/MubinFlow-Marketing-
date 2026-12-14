// Same object, two framings: desktop right-hand stage, portrait top band.
import { Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { buildStillLife } from '../lib/hero.js';
import { fitObject, ndcRect, toPx } from '../lib/fit.js';
import { run, note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const hero = buildStillLife(materialSet());
scene.add(hero);
const canvas = renderer.domElement;
const w = canvas.clientWidth, h = canvas.clientHeight;
const portrait = h > w;
// Text owns the top ~35% in portrait and the left ~38% on desktop.
const rect = fitObject(camera, hero, new Vector3(0.4, 0.9, 0.3),
  new Vector3(0.15, portrait ? 0.34 : 0.22, 1).normalize(), {
    margin: 0.05, band: portrait ? [-0.96, 0.5] : [-0.9, 0.95],
    xband: portrait ? [-1, 1] : [-0.2, 1] });
const px = toPx(rect, w, h);
const copy = document.querySelector('.copy').getBoundingClientRect();
const clear = px.top >= copy.bottom - 2 || px.left >= copy.right - 2;
const inside = px.left >= 0 && px.right <= w && px.top >= 0 && px.bottom <= h;
document.body.dataset.ok = String(clear && inside);
run(renderer, () => {
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`portrait ${portrait} | cropped ${!inside} | under text ${!clear}`);
});
