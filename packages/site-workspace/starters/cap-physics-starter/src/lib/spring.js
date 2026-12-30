// Critically damped spring (Unity SmoothDamp form). Stable at any dt,
// no overshoot, one object per animated value. Time in seconds.
export class Spring {
  constructor(value = 0, smooth = 0.12) {
    this.value = value;
    this.target = value;
    this.vel = 0;
    this.smooth = smooth; // seconds to reach about 95% of the way
  }

  step(dt) {
    const w = 2 / Math.max(1e-4, this.smooth);
    const x = w * dt;
    const k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const d = this.value - this.target;
    const tmp = (this.vel + w * d) * dt;
    this.vel = (this.vel - w * tmp) * k;
    this.value = this.target + (d + tmp) * k;
    return this.value;
  }

  get moving() {
    return Math.abs(this.value - this.target) > 0.01
      || Math.abs(this.vel) > 0.01;
  }
}
