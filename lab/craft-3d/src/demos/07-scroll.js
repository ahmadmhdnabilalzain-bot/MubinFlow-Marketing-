import Lenis from 'lenis';
import { Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { buildStillLife } from '../lib/hero.js';
import { panelWeights, sample } from '../lib/timeline.js';
import { note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const hero = buildStillLife(materialSet());
scene.add(hero);
const portrait = innerHeight > innerWidth;

// Camera keyframes: position and look-at share one timeline (0..1).
const pos = [
  { at: 0, v: [0.6, 3.2, 10.5] }, { at: 0.33, v: [-3.4, 1.6, 6.2] },
  { at: 0.66, v: [4.2, 2.4, 5.6] }, { at: 1, v: [0.6, 5.2, 9.4] },
];
const aim = [
  { at: 0, v: [0.4, 0.9, 0.3] }, { at: 0.33, v: [-1.3, 0.6, 0.3] },
  { at: 0.66, v: [1.2, 1.0, 0.3] }, { at: 1, v: [0.4, 0.6, 0.3] },
];
if (portrait) pos.forEach((k) => { k.v[1] += 0.8; k.v[2] += 6.5; });

const panels = [...document.querySelectorAll('.panel')];
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false });
window.__lenis = lenis; // tools drive scroll through it
const look = new Vector3(), at = new Vector3();
let n = 0;

function frame(now) {
  lenis.raf(now);
  const raw = lenis.limit ? lenis.scroll / lenis.limit : 0;
  const p = Math.min(1, Math.max(0, raw));
  camera.position.copy(sample(pos, p, at));
  camera.lookAt(sample(aim, p, look));
  hero.rotation.y = p * 1.6;
  const w = panelWeights(panels.length, p);
  panels.forEach((el, i) => { el.style.opacity = w[i].toFixed(3); });
  shadows.render(scene);
  renderer.render(scene, camera);
  // Probe for tests: panel weights must never all be near zero.
  window.__probe = { p, weightSum: w.reduce((a, b) => a + b, 0) };
  if (++n === 3) window.__ready = true;
  note(`p ${p.toFixed(2)} | panels ${w.map((x) => x.toFixed(1)).join(' ')}`);
}
renderer.setAnimationLoop(frame);
