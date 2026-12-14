import { InstancedMesh, Matrix4, Object3D } from 'three';
import { cameraParts, loadCamera } from '../lib/items.js';
import { loadRapier, Sim } from '../lib/physics.js';
import { detectTier } from '../lib/tier.js';
import {
  addLights, fitShadow, loadEnvironment, makeCatcher, makeStage,
} from '../lib/stage.js';
import { Field, PointerWorld } from '../lib/field.js';
import { demandLoop, note, params, rng } from '../lib/util.js';

const tier = detectTier();
const q = params();
const canvas = document.getElementById('c');

if (tier.name === 'poster') {
  document.getElementById('poster').hidden = false;
  canvas.remove();
  note('tier poster: static image, no WebGL');
} else boot();

// Poisson-ish points inside an ellipsoid: dart throwing, best of 40.
function homes(n, c, r, rand) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    let best = null, bestD = -1;
    for (let k = 0; k < 120; k += 1) {
      const a = rand() * 6.283, b = Math.acos(2 * rand() - 1);
      const s = Math.cbrt(rand());
      const p = { x: c.x + c.rx * s * Math.sin(b) * Math.cos(a),
        y: c.y + c.ry * s * Math.sin(b) * Math.sin(a),
        z: c.rz * s * Math.cos(b) };
      const d = Math.min(99, ...pts.map((o) => Math.hypot(
        p.x - o.x, p.y - o.y, p.z - o.z)));
      if (d > bestD) { best = p; bestD = d; }
      if (d > 2.15 * r) break;
    }
    pts.push(best);
  }
  return pts;
}

function layout(view, n) {
  const wide = view.w > 700;
  const c = wide
    ? { x: view.hw * 0.4, y: -view.hh * 0.02, rx: view.hw * 0.38,
      ry: view.hh * 0.82 }
    : { x: 0, y: -view.hh * 0.38, rx: view.hw * 0.86, ry: view.hh * 0.34 };
  c.rz = Math.min(c.rx, c.ry) * 0.8;
  const vol = (4 / 3) * Math.PI * c.rx * c.ry * c.rz;
  const r = Math.cbrt((0.3 * vol) / (n * (4 / 3) * Math.PI));
  return { c, r };
}

async function boot() {
  const R = await loadRapier();
  const stage = makeStage(canvas, tier);
  await loadEnvironment(stage.renderer, stage.scene,
    '/hdr/studio_small_09_1k.hdr');
  const cam = await loadCamera('/models/camera/Camera_01_1k.gltf',
    tier.name === 'low');
  const app = { R, stage, parts: cameraParts(cam),
    key: addLights(stage.scene, tier), sim: null, field: null, insts: [],
    dummies: [] };
  stage.scene.add(makeCatcher(-2.4, 0.2));
  app.wake = demandLoop((dt) => frame(app, dt));
  build(app);
  // One pointer listener set for the page; it follows the live field.
  new PointerWorld(stage.camera, canvas, () => app.field, app.wake);
  window.addEventListener('resize', () => { build(app); app.wake(); });
  if (!tier.reduce && !q.has('manual')) {
    intro(app.field, stage.view, app.wake);
  }
  exposeTestHooks(app);
  window.__ready = true;
}

const M = new Matrix4();

// One InstancedMesh per model part, all driven by the same body poses.
function draw(app, alpha) {
  const { sim, dummies, insts, parts, stage } = app;
  sim.sync(alpha);
  dummies.forEach((o, d) => {
    o.updateMatrix();
    parts.forEach((part, k) => {
      insts[k].setMatrixAt(d, M.multiplyMatrices(o.matrix, part.local));
    });
  });
  for (const inst of insts) inst.instanceMatrix.needsUpdate = true;
  stage.renderer.shadowMap.needsUpdate = true;
  stage.renderer.render(stage.scene, stage.camera);
}

function frame(app, dt) {
  const { sim } = app;
  draw(app, sim.update(dt));
  note(`${tier.name} | ${sim.items.length} bodies | awake ${sim.awake}`
    + ` | step ${sim.stats.ms.toFixed(2)} ms`);
  return !app.field.idle;
}

function addBody(app, h, size, rand) {
  const { R, sim } = app;
  const o = new Object3D();
  o.scale.setScalar(size);
  app.dummies.push(o);
  const q4 = randomQuat(rand);
  const body = sim.world.createRigidBody(R.RigidBodyDesc.dynamic()
    .setTranslation(h.x, h.y, h.z).setRotation(q4)
    .setLinearDamping(0.4).setAngularDamping(2).lockRotations());
  sim.world.createCollider(R.ColliderDesc.ball(size * 0.46)
    .setRestitution(0.4).setFriction(0.2), body);
  sim.add(body, o);
}

function randomQuat(rand) {
  const u1 = rand(), u2 = rand() * 6.2832, u3 = rand() * 6.2832;
  const a = Math.sqrt(1 - u1), b = Math.sqrt(u1);
  return { x: a * Math.sin(u2), y: a * Math.cos(u2),
    z: b * Math.sin(u3), w: b * Math.cos(u3) };
}

// (Re)build the cluster: first load and every resize.
function build(app) {
  const { scene, view } = app.stage;
  app.sim?.dispose();
  app.insts.forEach((m) => scene.remove(m));
  app.stage.fit();
  fitShadow(app.key, view);
  const n = Number(q.get('n')) || (view.w > 700 ? 54 : 28);
  const rand = rng(5);
  const { c, r } = layout(view, n);
  const hs = homes(n, c, r, rand);
  app.sim = new Sim({ gravity: 0, iterations: 4 });
  app.dummies = [];
  for (const h of hs) addBody(app, h, r * 2.1 * (0.9 + rand() * 0.2), rand);
  app.insts = app.parts.map((p) => {
    const m = new InstancedMesh(p.geo, p.mat, n);
    m.castShadow = true;
    scene.add(m);
    return m;
  });
  app.field = new Field(app.sim, hs, Math.max(view.hw, view.hh) * 0.28);
  draw(app, 1);
}

function exposeTestHooks(app) {
  window.__phys = {
    advance: (s) => { app.sim.advance(s); draw(app, 1); },
    pointer: (x, y, on = true) => {
      Object.assign(app.field.ptr, { x, y, on });
    },
    awake: () => app.sim.awake, stats: () => app.sim.stats,
    view: app.stage.view, field: () => app.field, sim: () => app.sim,
  };
}

// One scripted sweep so touch and idle desktops see the effect once.
// Wall-clock time, not tick count: timers starve when frames are slow.
function intro(field, view, wake) {
  const t0 = performance.now();
  const id = setInterval(() => {
    const t = (performance.now() - t0) / 1000;
    field.ptr.on = t < 1.5;
    field.ptr.x = view.hw * (0.1 + 0.6 * Math.min(1, t / 1.5));
    field.ptr.y = -view.hh * 0.2 + Math.sin(t * 4) * view.hh * 0.3;
    field.ptr.vx = view.hw * 0.4 * 60 / 90;
    field.ptr.vy = 0;
    wake();
    if (t > 1.6) clearInterval(id);
  }, 1000 / 60);
}
