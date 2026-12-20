/* One clock for every motion. Springs: stiffness 300, damping 28,
   mass 0.8. In manual mode (video capture) the clock is stepped by
   hand so every frame is exact. */
const LOW =
  (navigator.deviceMemory || 8) <= 2 ||
  (navigator.hardwareConcurrency || 8) <= 2;
/** Reduced motion or a low-power device: a still scene, fades only. */
export const REDUCED =
  matchMedia("(prefers-reduced-motion: reduce)").matches || LOW;
const subs = new Set();
export const clock = { t: 0, manual: false };

export class Spring {
  constructor(x = 0, k = 300, c = 28, m = 0.8) {
    Object.assign(this, { x, v: 0, to: x, k, c, m });
    subs.add(this);
  }
  set(to, jump = false) {
    this.to = to;
    if (jump || REDUCED) {
      this.x = to;
      this.v = 0;
    }
  }
  step(dt) {
    const a = (-this.k * (this.x - this.to) - this.c * this.v) / this.m;
    this.v += a * dt;
    this.x += this.v * dt;
    this.settled = Math.abs(this.v) < 1e-4 && Math.abs(this.x - this.to) < 1e-4;
    if (this.settled) {
      this.x = this.to;
      this.v = 0;
    }
  }
  tick(dt) {
    this.step(dt);
  }
}

/** Functions called every tick with (dt, t). Returns a remover. */
export function onTick(fn) {
  const o = { tick: (dt) => fn(dt, clock.t) };
  subs.add(o);
  return () => subs.delete(o);
}

export function tick(dt) {
  clock.t += dt;
  const n = Math.min(4, Math.ceil(dt / 0.008));
  for (let i = 0; i < n; i++) for (const s of subs) s.tick(dt / n);
}

/** Ease-out for the camera push-in (400 ms). */
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);

let last = performance.now();
let after = [];
export function afterFrame(fn) {
  after.push(fn);
}
export function start(render) {
  function frame(now) {
    if (document.hidden) {
      last = now;
      requestAnimationFrame(frame);
      return;
    }
    if (!clock.manual) {
      const dt = Math.min(0.05, (now - last) / 1000);
      tick(dt);
    }
    last = now;
    render();
    for (const f of after.splice(0)) f();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
export function step(dt, render) {
  tick(dt);
  render();
}
