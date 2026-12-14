// Spring-home plus pointer-repel forces for a cluster of dynamic bodies.
// Applied as impulses inside the fixed step. Pure data in, no DOM.
import { Plane, Raycaster, Vector2, Vector3 } from 'three';

const K = 26; // spring to home, 1/s^2
const C = 7.5; // damping, 1/s
const PUSH = 70; // repel acceleration at the pointer, units/s^2
const SWIPE = 0.9; // how much pointer speed is added to the push

export class Field {
  constructor(sim, homes, radius) {
    this.sim = sim; this.homes = homes; this.R = radius;
    this.ptr = { x: 0, y: 0, vx: 0, vy: 0, on: false };
    this.calm = 0;
    sim.hooks.push((dt) => this.step(dt));
  }

  step(dt) {
    const { ptr, R } = this;
    if (this.idle) return; // asleep: forces would wake every body
    let top = 0;
    this.sim.items.forEach((it, i) => {
      const b = it.body, p = it.cur, h = this.homes[i], v = b.linvel();
      let ax = K * (h.x - p.x) - C * v.x;
      let ay = K * (h.y - p.y) - C * v.y;
      let az = K * (h.z - p.z) - C * v.z;
      if (ptr.on) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy);
        if (d < R) {
          const f = (1 - d / R) ** 2, n = 1 / Math.max(d, 1e-3);
          ax += (dx * n * PUSH + ptr.vx * SWIPE) * f;
          ay += (dy * n * PUSH + ptr.vy * SWIPE) * f;
          az += (i % 2 ? 1 : -1) * PUSH * 0.35 * f;
        }
      }
      const m = b.mass();
      b.applyImpulse({ x: ax * m * dt, y: ay * m * dt, z: az * m * dt }, true);
      top = Math.max(top, Math.hypot(v.x, v.y, v.z));
    });
    this.calm = top < 0.03 && !ptr.on ? this.calm + dt : 0;
    if (this.calm > 0.5) this.sleepAll();
  }

  sleepAll() {
    for (const it of this.sim.items) {
      it.body.setLinvel({ x: 0, y: 0, z: 0 }, false);
      it.body.sleep();
    }
  }

  get idle() { return this.calm > 0.5 && !this.ptr.on; }
}

// Pointer to world position on the z = 0 plane, plus smoothed velocity.
export class PointerWorld {
  constructor(camera, canvas, getField, wake) {
    this.ray = new Raycaster();
    this.plane = new Plane(new Vector3(0, 0, 1), 0);
    this.hit = new Vector3();
    const set = (e) => {
      const f = getField();
      const r = canvas.getBoundingClientRect();
      this.ray.setFromCamera(new Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -(((e.clientY - r.top) / r.height) * 2 - 1)), camera);
      if (!this.ray.ray.intersectPlane(this.plane, this.hit)) return;
      const k = 0.35; // smooth the speed, raw deltas are spiky
      f.ptr.vx += ((this.hit.x - f.ptr.x) * 60 - f.ptr.vx) * k;
      f.ptr.vy += ((this.hit.y - f.ptr.y) * 60 - f.ptr.vy) * k;
      f.ptr.x = this.hit.x; f.ptr.y = this.hit.y; f.ptr.on = true;
      wake();
    };
    canvas.addEventListener('pointermove', set);
    canvas.addEventListener('pointerdown', set);
    const off = () => {
      const f = getField();
      f.ptr.on = false; f.ptr.vx = 0; f.ptr.vy = 0;
      wake();
    };
    canvas.addEventListener('pointerleave', off);
    canvas.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse') off();
    });
    canvas.addEventListener('pointercancel', off);
  }
}
