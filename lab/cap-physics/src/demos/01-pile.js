import { loadRapier, restDamping, Sim } from '../lib/physics.js';
import { detectTier } from '../lib/tier.js';
import {
  addLights, fitShadow, loadEnvironment, makeCatcher, makeStage,
} from '../lib/stage.js';
import { makeItem, materials } from '../lib/items.js';
import { Grab } from '../lib/grab.js';
import { demandLoop, note, params, rng } from '../lib/util.js';

const tier = detectTier();
const q = params();
const kinds = ['box', 'ball', 'pill', 'coin', 'ring'];
const canvas = document.getElementById('c');
const isStill = q.has('still') || q.has('manual');

function staticCopy() {
  document.querySelector('.copy p').textContent =
    'A pile of glossy shapes at rest. Motion is off on this device.';
}

if (tier.name === 'poster') {
  document.getElementById('poster').hidden = false;
  canvas.remove();
  document.getElementById('shake').remove();
  staticCopy();
  note('tier poster: static image, no WebGL');
} else boot();

async function boot() {
  const R = await loadRapier();
  const stage = makeStage(canvas, tier);
  const { renderer, scene, camera, view } = stage;
  await loadEnvironment(renderer, scene, '/hdr/studio_small_09_1k.hdr');
  const key = addLights(scene, tier);
  const mats = materials();
  let sim, meshes = [], grab = null;

  const render = () => {
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };
  const wake = demandLoop((dt) => {
    sim.sync(sim.update(dt));
    render();
    note(`${tier.name} | ${sim.items.length} bodies | awake ${sim.awake}`
      + ` | step ${sim.stats.ms.toFixed(2)} ms`);
    return sim.awake > 0 || !!grab?.held;
  });

  const build = () => {
    sim?.dispose();
    for (const m of meshes) scene.remove(m);
    stage.fit();
    fitShadow(key, view);
    const u = view.w > 700 ? view.hw * 2 / 18 : view.hw * 2 / 8;
    sim = new Sim({ gravity: -24 });
    restDamping(sim);
    addBounds(sim, R, view, u);
    meshes = spawn(sim, R, mats, scene, view, u, q);
    grab = tier.reduce ? null
      : new Grab(sim, camera, canvas, () => meshes, wake);
    if (tier.reduce) { sim.advance(7); render(); }
  };

  scene.add(makeCatcher(-1.5));
  build();
  window.addEventListener('resize', debounce(() => { build(); wake(); }));
  document.getElementById('shake').addEventListener('click', () => {
    shake(sim); wake();
  });
  if (tier.reduce) hideInteraction();
  else if (!isStill) wake();
  window.__phys = {
    advance: (s) => { sim.advance(s); render(); },
    awake: () => sim.awake, bodies: () => sim.items.length,
    stats: () => sim.stats, grab: () => grab, wake, sim: () => sim,
    topItem: () => {
      const top = [...meshes].sort((a, b) => b.position.y - a.position.y)[0];
      const v = top.position.clone().project(camera);
      return [(v.x + 1) / 2 * view.w, (1 - v.y) / 2 * view.h];
    },
  };
  window.__ready = true;
}

function hideInteraction() {
  staticCopy();
  document.getElementById('shake').remove();
  canvas.style.pointerEvents = 'none';
}

function debounce(fn, ms = 250) {
  let t = 0;
  return () => { clearTimeout(t); t = setTimeout(fn, ms); };
}

// Walls at the viewport edges, floor at the bottom, slab front/back.
// No ceiling: the side walls are tall and gravity brings throws back.
function addBounds(sim, R, view, u) {
  const wall = (x, y, z, hx, hy, hz) => sim.world.createCollider(
    R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z)
      .setFriction(0.8).setRestitution(0.2));
  const t = 4, tall = 60, depth = 1.5 * u;
  wall(-view.hw * 0.97 - t, 0, 0, t, tall, depth);
  wall(view.hw * 0.97 + t, 0, 0, t, tall, depth);
  wall(0, -view.hh - t + 0.1 * u, 0, view.hw + 2 * t, t, depth);
  wall(0, 0, -depth - t, view.hw + 2 * t, tall, t);
  wall(0, 0, depth + t, view.hw + 2 * t, tall, t);
}

function spawn(sim, R, mats, scene, view, u, q) {
  const rand = rng(Number(q.get('seed')) || 11);
  const count = Number(q.get('n')) || (view.w > 700 ? 46 : 24);
  const meshes = [];
  for (let i = 0; i < count; i += 1) {
    const size = u * (0.82 + rand() * 0.38);
    const { mesh, col } = makeItem(kinds[i % kinds.length], size, R,
      mats[Math.floor(rand() * mats.length)]);
    const x = (rand() - 0.5) * (view.hw * 2 - 5 * u);
    const y = view.hh + 2 * u + i * u * 0.75;
    const body = sim.world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(x, y, (rand() - 0.5) * u)
      .setRotation(randomQuat(rand)).setLinearDamping(0.05)
      .setAngularDamping(0.5).setCanSleep(true));
    sim.world.createCollider(col.setDensity(1).setFriction(0.7)
      .setRestitution(0.3), body);
    scene.add(mesh);
    sim.add(body, mesh);
    meshes.push(mesh);
  }
  sim.sync(1);
  return meshes;
}

function randomQuat(rand) {
  const a = rand() * 6.28, b = rand() * 6.28, c = rand() * 6.28;
  const s = Math.sin(a / 2), d = Math.cos(a / 2);
  return { x: s * Math.cos(b), y: s * Math.sin(b) * Math.cos(c),
    z: s * Math.sin(b) * Math.sin(c), w: d };
}

function shake(sim) {
  for (const it of sim.items) {
    const m = it.body.mass();
    it.body.applyImpulse({ x: (Math.random() - 0.5) * m * 14,
      y: m * (11 + Math.random() * 9), z: 0 }, true);
    it.body.applyTorqueImpulse(
      { x: 0, y: 0, z: (Math.random() - 0.5) * m }, true);
  }
}
