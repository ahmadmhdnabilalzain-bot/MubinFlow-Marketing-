// Bare stage for cutting poster stills: ?w=1600&h=1280
import { buildScene, makeCamera, makeRenderer, applyEnv } from
  './lib/hero-3d.js';

const q = new URLSearchParams(location.search);
const canvas = document.getElementById('hero-canvas');
const r = makeRenderer(canvas, { dpr: 1, shadow: 1024 });
const { scene, world, key } = buildScene();
key.shadow.mapSize.set(2048, 2048);
applyEnv(r, scene);
const w = innerWidth, h = innerHeight;
r.setSize(w, h, false);
const cam = makeCamera(w / h);
world.rotation.y = Number(q.get('ry') || 0.12);
for (let i = 0; i < 3; i += 1) r.render(scene, cam);
window.__ready = true;
