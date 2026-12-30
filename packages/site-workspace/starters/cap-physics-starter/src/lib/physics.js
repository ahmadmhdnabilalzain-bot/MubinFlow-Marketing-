// Rapier world on a fixed time step, with render interpolation, sleep
// bookkeeping and timing stats. Main thread: see cap-physics.md.
import RAPIER from '@dimforge/rapier3d-compat';
import { Quaternion, Vector3 } from 'three';

export const STEP = 1 / 60;
const MAX_SUBSTEPS = 5; // spiral-of-death guard: drop time past this

export async function loadRapier() {
  await RAPIER.init();
  return RAPIER;
}

export class Sim {
  constructor({ gravity = -20, iterations = 6 } = {}) {
    this.R = RAPIER;
    this.world = new RAPIER.World({ x: 0, y: gravity, z: 0 });
    this.world.timestep = STEP;
    this.world.numSolverIterations = iterations;
    this.items = []; // { body, obj, prev, cur, pq, cq, ...user }
    this.acc = 0;
    this.hooks = []; // run before every fixed step: (dt) => void
    this.stats = { steps: 0, ms: 0, worst: 0 };
  }

  add(body, obj, extra = {}) {
    const t = body.translation(), r = body.rotation();
    const it = {
      body, obj, ...extra,
      prev: new Vector3(t.x, t.y, t.z), cur: new Vector3(t.x, t.y, t.z),
      pq: new Quaternion(r.x, r.y, r.z, r.w),
      cq: new Quaternion(r.x, r.y, r.z, r.w),
    };
    this.items.push(it);
    return it;
  }

  // Advance by real elapsed time; returns the interpolation alpha.
  update(dt) {
    this.acc += Math.min(dt, 0.1);
    let n = 0;
    while (this.acc >= STEP && n < MAX_SUBSTEPS) {
      this.stepOnce();
      this.acc -= STEP;
      n += 1;
    }
    if (n === MAX_SUBSTEPS) this.acc = 0;
    return this.acc / STEP;
  }

  stepOnce() {
    for (const h of this.hooks) h(STEP);
    for (const it of this.items) {
      it.prev.copy(it.cur);
      it.pq.copy(it.cq);
    }
    const t0 = performance.now();
    this.world.step();
    const ms = performance.now() - t0;
    this.stats.steps += 1;
    this.stats.ms += (ms - this.stats.ms) * 0.05;
    this.stats.worst = Math.max(this.stats.worst * 0.995, ms);
    for (const it of this.items) this.read(it);
  }

  read(it) {
    const t = it.body.translation(), r = it.body.rotation();
    it.cur.set(t.x, t.y, t.z);
    it.cq.set(r.x, r.y, r.z, r.w);
  }

  // Write interpolated poses to the three.js objects.
  sync(alpha = 1) {
    for (const it of this.items) {
      if (!it.obj) continue;
      it.obj.position.lerpVectors(it.prev, it.cur, alpha);
      it.obj.quaternion.slerpQuaternions(it.pq, it.cq, alpha);
    }
  }

  // Step n seconds synchronously: tests, posters, reduced motion.
  advance(seconds) {
    const n = Math.round(seconds / STEP);
    for (let i = 0; i < n; i += 1) this.stepOnce();
    this.acc = 0;
    this.sync(1);
  }

  get awake() {
    let n = 0;
    for (const it of this.items) if (!it.body.isSleeping()) n += 1;
    return n;
  }

  wakeAll() {
    for (const it of this.items) it.body.wakeUp();
  }

  dispose() {
    this.world.free();
    this.items.length = 0;
  }
}

// Rolling shapes (capsules, balls) creep below Rapier's sleep threshold
// for a long time, and one creeper keeps its whole island awake. Two
// fixes: damp only when nearly still (throws stay lively), and force
// the pile to sleep once every body has been calm for `calm` seconds.
export function restDamping(sim, o = {}) {
  const { slow = 1.5, ang = 4, lin = 1, calm = 0.8, eps = 0.9 } = o;
  let still = 0;
  sim.hooks.push((dt) => {
    let top = 0;
    for (const it of sim.items) {
      const b = it.body;
      if (b.isSleeping()) continue;
      const v = b.linvel(), a = b.angvel();
      const s = Math.hypot(v.x, v.y, v.z) + Math.hypot(a.x, a.y, a.z);
      top = Math.max(top, s);
      b.setAngularDamping(s < slow ? ang : 0.4);
      b.setLinearDamping(s < slow ? lin : 0.05);
    }
    // Contact jitter spikes to ~0.8 on a resting pile: reset only on a
    // clear movement (2x eps), not on every spike.
    if (top < eps) still += dt;
    else if (top > eps * 2) still = 0;
    if (still > calm) for (const it of sim.items) it.body.sleep();
  });
}
