// The particles: each has a home in the shape and a spring to it. A
// pointer pushes the ones near it away; let go and they flow home.
// Fixed small steps, so a slow frame cannot blow the sim up.
import { mulberry32 } from "./fill";
import type { Pt } from "./types";

export interface SimOptions {
  start?: "formed" | "scattered";  // default formed
  width?: number; height?: number; // the field a scatter fills
  radius?: number;                 // pointer reach in px; default 90
  push?: number;                   // push at contact, px/s^2; default 9000
  spring?: number;                 // pull home, 1/s^2; default 26
  damping?: number;                // 1/s; default 7
  seed?: number;
}

const SUB = 1 / 120;

export class ParticleSim {
  readonly n: number;
  readonly x: Float32Array; readonly y: Float32Array;
  readonly vx: Float32Array; readonly vy: Float32Array;
  readonly hx: Float32Array; readonly hy: Float32Array;
  private readonly angle: Float32Array;
  private readonly o: Required<Omit<SimOptions, "start" | "width"
    | "height" | "seed">>;

  constructor(home: Float32Array, o: SimOptions = {}) {
    this.n = home.length / 2;
    const f = () => new Float32Array(this.n);
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f();
    this.hx = f(); this.hy = f(); this.angle = f();
    this.o = { radius: o.radius ?? 90, push: o.push ?? 9000,
      spring: o.spring ?? 26, damping: o.damping ?? 7 };
    const rnd = mulberry32(o.seed ?? 1);
    for (let i = 0; i < this.n; i++) {
      this.hx[i] = home[2 * i]!; this.hy[i] = home[2 * i + 1]!;
      this.angle[i] = rnd() * Math.PI * 2;
      const away = o.start === "scattered";
      this.x[i] = away ? rnd() * (o.width ?? 1) : this.hx[i]!;
      this.y[i] = away ? rnd() * (o.height ?? 1) : this.hy[i]!;
    }
  }

  step(dt: number, pointer: Pt | null): void {
    for (let rem = Math.max(0, dt); rem > 1e-9; rem -= SUB) {
      this.sub(Math.min(rem, SUB), pointer);
    }
    if (!pointer && this.nearHome()) this.snap();
  }

  private sub(h: number, p: Pt | null): void {
    const { spring, damping, radius, push } = this.o;
    const keep = Math.exp(-damping * h), r2 = radius * radius;
    for (let i = 0; i < this.n; i++) {
      let ax = spring * (this.hx[i]! - this.x[i]!);
      let ay = spring * (this.hy[i]! - this.y[i]!);
      if (p) {
        const dx = this.x[i]! - p.x, dy = this.y[i]! - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          const d = Math.sqrt(d2), f = 1 - d / radius;
          const ux = d > 1e-3 ? dx / d : Math.cos(this.angle[i]!);
          const uy = d > 1e-3 ? dy / d : Math.sin(this.angle[i]!);
          ax += ux * push * f * f; ay += uy * push * f * f;
        }
      }
      this.vx[i] = (this.vx[i]! + ax * h) * keep;
      this.vy[i] = (this.vy[i]! + ay * h) * keep;
      this.x[i] = this.x[i]! + this.vx[i]! * h;
      this.y[i] = this.y[i]! + this.vy[i]! * h;
    }
  }

  /** Mean distance from home, in px. */
  displacement(): number {
    let s = 0;
    for (let i = 0; i < this.n; i++) {
      s += Math.hypot(this.x[i]! - this.hx[i]!, this.y[i]! - this.hy[i]!);
    }
    return this.n ? s / this.n : 0;
  }

  /** Every particle within half a pixel of home and nearly still. */
  private nearHome(): boolean {
    for (let i = 0; i < this.n; i++) {
      const dx = this.x[i]! - this.hx[i]!, dy = this.y[i]! - this.hy[i]!;
      if (dx * dx + dy * dy > 0.25) return false;
      if (Math.abs(this.vx[i]!) + Math.abs(this.vy[i]!) > 2) return false;
    }
    return true;
  }

  settled(): boolean { return this.nearHome(); }

  snap(): void {
    this.x.set(this.hx); this.y.set(this.hy);
    this.vx.fill(0); this.vy.fill(0);
  }
}

export const createSim = (home: Float32Array, o?: SimOptions) =>
  new ParticleSim(home, o);
