// Drag and throw: a damped spring pulls the grab point on the body to
// the pointer, applied as impulses inside the fixed step. Release keeps
// the velocity, so the throw is just physics.
import { Plane, Raycaster, Vector2, Vector3 } from 'three';

const K = 110; // spring stiffness, 1/s^2
const C = 17; // damping, 1/s  (about critical for K = 110)
const MAX_ACC = 520; // clamp so a far-off pointer cannot explode a body
const MAX_SPEED = 32; // throw speed cap, units/s

export class Grab {
  constructor(sim, camera, canvas, pickables, onWake) {
    this.sim = sim; this.camera = camera; this.canvas = canvas;
    this.pickables = pickables; // () => meshes
    this.onWake = onWake;
    this.ray = new Raycaster();
    this.plane = new Plane(new Vector3(0, 0, 1), 0);
    this.target = new Vector3();
    this.anchor = new Vector3(); // body-local grab point
    this.held = null;
    this.tmp = new Vector3();
    this.hitp = new Vector3();
    sim.hooks.push((dt) => this.apply(dt));
    canvas.addEventListener('pointerdown', (e) => this.down(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    canvas.addEventListener('pointerup', (e) => this.up(e));
    canvas.addEventListener('pointercancel', (e) => this.up(e));
  }

  aim(e) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1,
      -(((e.clientY - r.top) / r.height) * 2 - 1));
    this.ray.setFromCamera(ndc, this.camera);
  }

  down(e) {
    this.aim(e);
    const hit = this.ray.intersectObjects(this.pickables(), true)[0];
    if (!hit) return;
    this.held = this.itemOf(hit.object);
    this.canvas.setPointerCapture(e.pointerId);
    this.plane.constant = -hit.point.z; // drag in the plane we grabbed
    this.anchor.copy(hit.point).sub(this.held.obj.position)
      .applyQuaternion(this.held.obj.quaternion.clone().invert());
    this.target.copy(hit.point);
    this.canvas.style.cursor = 'grabbing';
    this.onWake();
  }

  // Hit may be a child mesh of a loaded model: walk up to the item root.
  itemOf(obj) {
    for (let o = obj; o; o = o.parent) {
      const it = this.sim.items.find((i) => i.obj === o);
      if (it) return it;
    }
    return null;
  }

  move(e) {
    this.aim(e);
    if (!this.held) {
      const hit = this.ray.intersectObjects(this.pickables(), true)[0];
      this.canvas.style.cursor = hit ? 'grab' : 'default';
      return;
    }
    const p = this.ray.ray.intersectPlane(this.plane, this.hitp);
    if (p) this.target.copy(p);
  }

  up() {
    if (!this.held) return;
    const v = this.held.body.linvel();
    const s = Math.hypot(v.x, v.y, v.z);
    if (s > MAX_SPEED) {
      const k = MAX_SPEED / s;
      this.held.body.setLinvel({ x: v.x * k, y: v.y * k, z: v.z * k }, true);
    }
    this.held = null;
    this.canvas.style.cursor = 'grab';
  }

  apply(dt) {
    const it = this.held;
    if (!it) return;
    const b = it.body;
    const q = it.cq, t = it.cur;
    const p = this.tmp.copy(this.anchor).applyQuaternion(q).add(t);
    const v = b.linvel();
    const m = b.mass();
    const ax = Math.max(-MAX_ACC, Math.min(MAX_ACC,
      K * (this.target.x - p.x) - C * v.x));
    const ay = Math.max(-MAX_ACC, Math.min(MAX_ACC,
      K * (this.target.y - p.y) - C * v.y));
    const az = K * (this.target.z - p.z) - C * v.z;
    b.applyImpulseAtPoint({ x: ax * m * dt, y: ay * m * dt, z: az * m * dt },
      { x: p.x, y: p.y, z: p.z }, true);
  }
}
