// Springs (stiffness 300, damping 28, mass 0.8), a shared frame loop and
// layoutId continuity (FLIP). Everything runs on one clock so a recording
// can step it frame by frame.
export const K = 300, C = 28, M = 0.8;
export const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

export class Spring {
  constructor(v = 0) { this.x = v; this.v = 0; this.t = v; }
  set(t) { this.t = t; if (reduced) { this.x = t; this.v = 0; } return this; }
  snap(v) { this.x = this.t = v; this.v = 0; return this; }
  kick(dv) { if (!reduced) this.v += dv; return this; }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((-K * (this.x - this.t) - C * this.v) / M) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  get rest() {
    return Math.abs(this.x - this.t) < 5e-4 && Math.abs(this.v) < 5e-4;
  }
}

const subs = new Set();
let last = 0, running = false;
export const frame = { t: 0, dt: 0 };
export function onFrame(fn) { subs.add(fn); return () => subs.delete(fn); }
export function start() {
  if (running) return;
  running = true;
  const tick = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now; frame.t += dt; frame.dt = dt;
    for (const fn of subs) fn(frame.t, dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Spring a 0..1 value and hand each step to `fn`. Resolves at rest. */
export function run(fn, from = 0, to = 1) {
  const s = new Spring(from);
  s.set(to);
  if (reduced) { fn(to); return Promise.resolve(); }
  fn(from);
  return new Promise((done) => {
    const off = onFrame((t, dt) => {
      fn(s.step(dt));
      if (s.rest) { fn(to); off(); done(); }
    });
  });
}

/** Enter: rise and fade in (reduced motion: fade only, 150 ms). */
export function enter(el, i = 0) {
  if (!el) return Promise.resolve();
  if (reduced) {
    el.style.opacity = 0;
    return run((p) => { el.style.opacity = p; }, 0, 1);
  }
  el.style.opacity = 0;
  return new Promise((ok) => setTimeout(() => run((p) => {
    el.style.opacity = Math.min(1, Math.max(0, p));
    el.style.transform = `translateY(${(1 - p) * 14}px)
      scale(${.985 + .015 * p})`;
  }).then(() => { el.style.transform = ''; ok(); }), i * 45));
}

/** layoutId continuity: snap before a swap, play after it. */
const snaps = new Map();
export const flip = {
  snap(root = document) {
    snaps.clear();
    root.querySelectorAll('[data-layout-id]').forEach((e) => {
      snaps.set(e.dataset.layoutId, e.getBoundingClientRect());
    });
  },
  play(root = document) {
    root.querySelectorAll('[data-layout-id]').forEach((e) => {
      const a = snaps.get(e.dataset.layoutId);
      if (!a || reduced) return;
      const b = e.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      const sx = a.width / (b.width || 1), sy = a.height / (b.height || 1);
      if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
      e.style.transformOrigin = '0 0';
      run((p) => {
        e.style.transform = `translate(${dx * (1 - p)}px,${dy * (1 - p)}px) `
          + `scale(${sx + (1 - sx) * p},${sy + (1 - sy) * p})`;
      }).then(() => { e.style.transform = ''; });
    });
    snaps.clear();
  },
};
