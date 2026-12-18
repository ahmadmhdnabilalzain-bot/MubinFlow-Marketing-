// A small stable-fluids grid (velocity and dye) for the smoke and ink
// cursors. The grid is n by n cells over the stage; forces and dye are
// added in stage fractions (0 to 1). Jos Stam's method: add, diffuse,
// project, advect; no outside code.
export class MarketingFluid {
  readonly n: number;
  u: Float32Array; v: Float32Array; u0: Float32Array; v0: Float32Array;
  d: Float32Array; d0: Float32Array; // dye
  h: Float32Array; h0: Float32Array; // a second dye (hue index 0..1)
  p: Float32Array; div: Float32Array;
  constructor(n: number) {
    this.n = n;
    const m = (n + 2) * (n + 2);
    const a = () => new Float32Array(m);
    this.u = a(); this.v = a(); this.u0 = a(); this.v0 = a();
    this.d = a(); this.d0 = a(); this.h = a(); this.h0 = a();
    this.p = a(); this.div = a();
  }
  at(i: number, j: number): number { return i + (this.n + 2) * j; }

  /** Adds a push (fx, fy in cells per second) and dye around a point. */
  splat(x: number, y: number, fx: number, fy: number, r: number,
    dye: number, hue: number): void {
    const n = this.n, cx = x * n, cy = y * n;
    const R = Math.max(1, r * n);
    for (let j = Math.max(1, Math.floor(cy - R)); j <= Math.min(n,
      Math.ceil(cy + R)); j++)
      for (let i = Math.max(1, Math.floor(cx - R)); i <= Math.min(n,
        Math.ceil(cx + R)); i++) {
        const w = Math.max(0, 1 - Math.hypot(i - cx, j - cy) / R);
        if (w <= 0) continue;
        const k = this.at(i, j);
        this.u[k] = this.u[k]! + fx * w; this.v[k] = this.v[k]! + fy * w;
        this.d[k] = Math.min(2, this.d[k]! + dye * w);
        this.h[k] = this.h[k]! * (1 - w) + hue * w;
      }
  }

  private bounds(b: number, x: Float32Array): void {
    const n = this.n;
    for (let i = 1; i <= n; i++) {
      x[this.at(0, i)] = b === 1 ? -x[this.at(1, i)]! : x[this.at(1, i)]!;
      x[this.at(n + 1, i)] = b === 1 ? -x[this.at(n, i)]!
        : x[this.at(n, i)]!;
      x[this.at(i, 0)] = b === 2 ? -x[this.at(i, 1)]! : x[this.at(i, 1)]!;
      x[this.at(i, n + 1)] = b === 2 ? -x[this.at(i, n)]!
        : x[this.at(i, n)]!;
    }
  }

  private solve(b: number, x: Float32Array, x0: Float32Array, a: number,
    c: number, it: number): void {
    const n = this.n;
    for (let k = 0; k < it; k++) {
      for (let j = 1; j <= n; j++)
        for (let i = 1; i <= n; i++) {
          const q = this.at(i, j);
          x[q] = (x0[q]! + a * (x[q - 1]! + x[q + 1]! + x[q - n - 2]!
            + x[q + n + 2]!)) / c;
        }
      this.bounds(b, x);
    }
  }

  private project(): void {
    const n = this.n, { u, v, p, div } = this;
    for (let j = 1; j <= n; j++)
      for (let i = 1; i <= n; i++) {
        const q = this.at(i, j);
        div[q] = -0.5 * (u[q + 1]! - u[q - 1]! + v[q + n + 2]!
          - v[q - n - 2]!) / n;
        p[q] = 0;
      }
    this.bounds(0, div); this.bounds(0, p);
    this.solve(0, p, div, 1, 4, 10);
    for (let j = 1; j <= n; j++)
      for (let i = 1; i <= n; i++) {
        const q = this.at(i, j);
        u[q] = u[q]! - 0.5 * n * (p[q + 1]! - p[q - 1]!);
        v[q] = v[q]! - 0.5 * n * (p[q + n + 2]! - p[q - n - 2]!);
      }
    this.bounds(1, u); this.bounds(2, v);
  }

  private advect(b: number, d: Float32Array, d0: Float32Array,
    dt: number): void {
    const n = this.n, dt0 = dt * n;
    for (let j = 1; j <= n; j++)
      for (let i = 1; i <= n; i++) {
        const q = this.at(i, j);
        const x = Math.min(n + 0.5, Math.max(0.5, i - dt0 * this.u[q]!));
        const y = Math.min(n + 0.5, Math.max(0.5, j - dt0 * this.v[q]!));
        const i0 = Math.floor(x), j0 = Math.floor(y);
        const s1 = x - i0, t1 = y - j0;
        d[q] = (1 - s1) * ((1 - t1) * d0[this.at(i0, j0)]!
          + t1 * d0[this.at(i0, j0 + 1)]!) + s1 * ((1 - t1)
          * d0[this.at(i0 + 1, j0)]! + t1 * d0[this.at(i0 + 1, j0 + 1)]!);
      }
    this.bounds(b, d);
  }

  /** Vorticity confinement: pushes the flow to keep its small curls
   * (eddies and wisps) instead of smoothing them away. */
  private curl(eps: number, dt: number): void {
    const n = this.n, w = this.p; // p is free here: reused for the curl
    const { u, v } = this;
    for (let j = 1; j <= n; j++)
      for (let i = 1; i <= n; i++) {
        const q = this.at(i, j);
        w[q] = (v[q + 1]! - v[q - 1]! - (u[q + n + 2]! - u[q - n - 2]!))
          * 0.5;
      }
    for (let j = 2; j < n; j++)
      for (let i = 2; i < n; i++) {
        const q = this.at(i, j);
        const gx = (Math.abs(w[q + 1]!) - Math.abs(w[q - 1]!)) * 0.5;
        const gy = (Math.abs(w[q + n + 2]!) - Math.abs(w[q - n - 2]!)) * 0.5;
        const l = Math.hypot(gx, gy) + 1e-5;
        u[q] = u[q]! + (gy / l) * w[q]! * eps * dt;
        v[q] = v[q]! - (gx / l) * w[q]! * eps * dt;
      }
  }

  /** `lift` adds an upward push in proportion to dye (smoke); `curl`
   * keeps eddies alive; `fade` and `damp` are the share kept each
   * second. */
  step(dt: number, o: { lift: number; fade: number; damp: number;
    visc: number; curl?: number }): void {
    const n = this.n, s = Math.min(dt, 1 / 30);
    const m = this.u.length;
    if (o.curl) this.curl(o.curl, s);
    for (let q = 0; q < m; q++) this.v[q] = this.v[q]! - o.lift * s
      * this.d[q]!;
    this.u0.set(this.u); this.v0.set(this.v);
    this.solve(1, this.u, this.u0, s * o.visc * n * n, 1 + 4 * s * o.visc
      * n * n, 4);
    this.solve(2, this.v, this.v0, s * o.visc * n * n, 1 + 4 * s * o.visc
      * n * n, 4);
    this.project();
    this.u0.set(this.u); this.v0.set(this.v);
    this.advect(1, this.u, this.u0, s); this.advect(2, this.v, this.v0, s);
    this.project();
    this.d0.set(this.d); this.h0.set(this.h);
    this.advect(0, this.d, this.d0, s); this.advect(0, this.h, this.h0, s);
    const kd = Math.pow(o.fade, s), kv = Math.pow(o.damp, s);
    for (let q = 0; q < m; q++) {
      this.d[q] = this.d[q]! * kd; this.u[q] = this.u[q]! * kv;
      this.v[q] = this.v[q]! * kv;
    }
  }

  /** Total dye: zero when the picture is empty. */
  total(): number {
    let s = 0;
    for (let q = 0; q < this.d.length; q++) s += this.d[q]!;
    return s;
  }
}
