import { InstancedMesh, MeshPhysicalMaterial, Object3D, Color, SphereGeometry }
  from 'three';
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
const PALETTE = ['#2438ff', '#2438ff', '#f4f1ea', '#14161b', '#ff6a2b'];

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
  const { renderer, scene, camera, view } = stage;
  await loadEnvironment(renderer, scene, '/hdr/studio_small_09_1k.hdr');
  const key = addLights(scene, tier);
  scene.add(makeCatcher(-2.4, 0.14));
  const geo = new SphereGeometry(1, 40, 28);
  const mat = new MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1,
    clearcoatRoughness: 0.1 });
  let sim, field, inst, dummies;

  const render = () => {
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };
  const draw = (alpha) => {
    sim.sync(alpha);
    dummies.forEach((o, i) => {
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    render();
  };
  const wake = demandLoop((dt) => {
    draw(sim.update(dt));
    note(`${tier.name} | ${sim.items.length} bodies | awake ${sim.awake}`
      + ` | step ${sim.stats.ms.toFixed(2)} ms`);
    return !field.idle;
  });

  const build = () => {
    sim?.dispose();
    if (inst) scene.remove(inst);
    stage.fit();
    fitShadow(key, view);
    const n = Number(q.get('n')) || (view.w > 700 ? 210 : 90);
    const rand = rng(5);
    const { c, r } = layout(view, n);
    const hs = homes(n, c, r, rand);
    sim = new Sim({ gravity: 0, iterations: 4 });
    inst = new InstancedMesh(geo, mat, n);
    inst.castShadow = true;
    dummies = [];
    hs.forEach((h, i) => {
      const rr = r * (0.8 + rand() * 0.3);
      const o = new Object3D();
      o.scale.setScalar(rr);
      dummies.push(o);
      const pick = PALETTE[Math.floor(rand() * PALETTE.length)];
      inst.setColorAt(i, new Color(pick));
      const body = sim.world.createRigidBody(R.RigidBodyDesc.dynamic()
        .setTranslation(h.x, h.y, h.z).setLinearDamping(0.4)
        .setAngularDamping(2).lockRotations());
      sim.world.createCollider(R.ColliderDesc.ball(rr * 0.97)
        .setRestitution(0.4).setFriction(0.2), body);
      sim.add(body, o);
    });
    scene.add(inst);
    field = new Field(sim, hs, Math.max(view.hw, view.hh) * 0.28);
    new PointerWorld(camera, canvas, field, wake);
    draw(1);
  };

  build();
  window.addEventListener('resize', () => { build(); wake(); });
  if (!tier.reduce && !q.has('manual')) { intro(field, view, wake); }
  window.__phys = {
    advance: (s) => { sim.advance(s); draw(1); },
    pointer: (x, y, on = true) => { Object.assign(field.ptr, { x, y, on }); },
    awake: () => sim.awake, stats: () => sim.stats, view,
    field: () => field, sim: () => sim,
  };
  window.__ready = true;
}

// One scripted sweep so touch and idle desktops see the effect once.
function intro(field, view, wake) {
  let t = 0;
  const id = setInterval(() => {
    t += 1 / 60;
    field.ptr.on = t < 1.5;
    field.ptr.x = view.hw * (0.1 + 0.6 * (t / 1.5));
    field.ptr.y = -view.hh * 0.2 + Math.sin(t * 4) * view.hh * 0.3;
    field.ptr.vx = view.hw * 0.4 * 60 / 90; field.ptr.vy = 0;
    wake();
    if (t > 1.6) clearInterval(id);
  }, 1000 / 60);
}
