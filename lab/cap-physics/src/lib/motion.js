// Physics-feel without an engine: three small pieces of maths and one
// loop. No dependencies. Time is in seconds.

// Frame-rate-independent lerp. a moves towards b and keeps the same
// fraction of its remaining distance per second at 30, 60 or 144 fps.
// half-life = ln 2 / rate.  rate 6 = slow follow, 14 = snappy.
export function decay(a, b, rate, dt) {
  return b + (a - b) * Math.exp(-rate * dt);
}

// Damped spring x'' = w^2 (target - x) - 2 z w v, advanced in fixed
// sub-steps (semi-implicit Euler is stable while w * h < 0.5).
//   z = 1: critically damped, no overshoot (UI settles)
//   z < 1: under-damped, overshoots by exp(-pi z / sqrt(1 - z^2))
export class Spring {
  constructor(x = 0, { w = 10, z = 0.5 } = {}) {
    this.x = x; this.v = 0; this.target = x; this.w = w; this.z = z;
  }

  step(dt) {
    const h = 1 / 120;
    let t = Math.min(dt, 0.1);
    while (t > 1e-6) {
      const s = Math.min(h, t);
      const a = this.w * this.w * (this.target - this.x)
        - 2 * this.z * this.w * this.v;
      this.v += a * s;
      this.x += this.v * s;
      t -= s;
    }
    return this.x;
  }
}

// Scroll velocity in px/s, smoothed so one wheel tick does not spike.
export class Velocity {
  constructor(rate = 12) { this.v = 0; this.rate = rate; this.last = null; }

  step(pos, dt) {
    if (this.last === null) this.last = pos;
    const raw = dt > 0 ? (pos - this.last) / dt : 0;
    this.last = pos;
    this.v = decay(this.v, raw, this.rate, dt);
    return this.v;
  }
}

// One rAF loop for everything. Pauses when the tab is hidden and
// restarts with a fresh clock, so dt never contains the hidden gap.
export function startLoop(tick) {
  let raf = 0, last = 0;
  const frame = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    tick(dt, now / 1000);
    raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange',
    () => (document.hidden ? stop() : play()));
  play();
  return { play, stop, get running() { return raf !== 0; } };
}
