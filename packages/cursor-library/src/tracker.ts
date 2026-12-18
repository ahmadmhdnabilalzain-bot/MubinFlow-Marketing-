// Turns pointer events into the frame a cursor reads: position, speed,
// press, clicks since the last tick, and the element under the pointer.
// Pure and clock-free, so tests drive it with made-up times.
import type { MarketingFrame, MarketingPoint,
  MarketingRect } from "./types";

export class MarketingTracker {
  private x = 0; private y = 0; private vx = 0; private vy = 0;
  private lx = 0; private ly = 0; private lt = 0;
  private inside = false; private down = false; private since = 0;
  private clicks: MarketingPoint[] = [];
  private hover: MarketingRect | null = null;
  private clock = 0;
  constructor(public w: number, public h: number) {}

  move(x: number, y: number, t: number): void {
    if (!this.inside) { this.lx = x; this.ly = y; this.lt = t; }
    this.x = x; this.y = y; this.inside = true;
    const dt = t - this.lt;
    if (dt > 0.001) {
      const k = Math.min(1, dt / 0.05);
      this.vx += ((x - this.lx) / dt - this.vx) * k;
      this.vy += ((y - this.ly) / dt - this.vy) * k;
      this.lx = x; this.ly = y; this.lt = t;
    }
  }
  press(x: number, y: number, t: number): void {
    this.move(x, y, t);
    this.down = true; this.since = t;
    this.clicks.push({ x, y });
  }
  release(): void { this.down = false; }
  leave(): void { this.inside = false; this.down = false; }
  setHover(r: MarketingRect | null): void { this.hover = r; }

  /** The frame at time t (seconds). Clicks are handed over once. */
  frame(t: number): MarketingFrame {
    const dt = this.clock === 0 ? 1 / 60 : Math.min(0.1, t - this.clock);
    this.clock = t;
    // A pointer that stopped moving has stopped: let speed fall away.
    if (t - this.lt > 0.06) {
      const k = Math.exp(-12 * dt);
      this.vx *= k; this.vy *= k;
    }
    const clicks = this.clicks; this.clicks = [];
    return { t, dt: Math.max(dt, 1e-4), w: this.w, h: this.h, x: this.x,
      y: this.y, vx: this.vx, vy: this.vy,
      speed: Math.hypot(this.vx, this.vy), inside: this.inside,
      down: this.down, held: this.down ? t - this.since : 0, clicks,
      hover: this.hover };
  }
}
