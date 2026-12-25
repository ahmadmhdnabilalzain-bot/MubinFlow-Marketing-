// Lightning, electric border and electric outline on a 2D canvas.
// Two tiers: live, and still (one frozen frame, no timer at all).
import {
  nextFrame, stopFrame, ratio,
} from "../../../../../tools/lib/governor.mjs";
import { detectEnv } from "../../capabilities";
import { watchSize } from "../../interact/resize";
import { makeBolt, type Pt, type Seg } from "./bolt";
import { borderPoints } from "./border";
import { drawLoop, drawSegs, HAIRLINE, type Ctx2, type Look }
  from "./draw";
import { FlashGovernor } from "./flash";
import { outlinePoints } from "./outline";
import { rng } from "../../scenes/math";

export type { Ctx2 } from "./draw";
export type { Pt, Seg } from "./bolt";
export { makeBolt } from "./bolt";
export { borderPoints } from "./border";
export { outlinePoints } from "./outline";
export { FlashGovernor } from "./flash";

export type ElectricKind = "bolt" | "border" | "outline";
export type ElectricTier = "live" | "still";
export interface ElectricOpts {
  kind: ElectricKind;
  seed?: number;
  colour?: string;       // a neutral hex only; anything else is paper
  width?: number;        // px, never over one and a quarter
  amp?: number;          // border and outline ripple, in pixels
  radius?: number;       // border corner radius
  shape?: readonly Pt[]; // outline: any closed shape, in canvas pixels
  from?: Pt; to?: Pt;    // bolt ends as 0..1 of the canvas
  gapMs?: [number, number]; decayMs?: number;
}
export interface Deps {
  now(): number; raf(cb: (t: number) => void): number; caf(id: number): void;
}
export interface Electric {
  readonly tier: ElectricTier;
  readonly frames: number;   // frames painted
  readonly strikes: number;  // bolts struck (the frozen one counts)
  readonly strikeLog: readonly number[]; // time of each live strike, ms
  strike(): boolean;         // ask for a bolt; refused if too soon
  pause(): void;             // no frames while off screen; live tier only
  resume(): void;
  stop(): void;
  resize(): void;            // the size object changed: paint for it
}
export interface Size { width: number; height: number }
type Env = { reducedMotion: boolean; saveData: boolean };

export function electricTier(env: Env): ElectricTier {
  return env.reducedMotion || env.saveData ? "still" : "live";
}

const browserDeps = (): Deps => ({ now: () => performance.now(),
  raf: (f) => nextFrame(f), caf: (i) => stopFrame(i) });

/** The brand's paper, the only light the strokes take by default. */
export const PAPER = "#F4F6F8";

/** A grey or the paper: a colour with no hue passes; a saturated one
 * (the neon the bans refuse), pure white and pure black fall to paper. */
export function neutralColour(c: string | undefined): string {
  const m = /^#([0-9a-fA-F]{6})$/.exec(c ?? "");
  if (!m) return PAPER;
  const v = [0, 2, 4].map((i) => parseInt(m[1]!.slice(i, i + 2), 16));
  const spread = Math.max(...v) - Math.min(...v);
  const pure = v.every((x) => x === 255) || v.every((x) => x === 0);
  return spread <= 24 && !pure ? `#${m[1]}` : PAPER;
}

function look(o: ElectricOpts, alpha: number): Look {
  return { colour: neutralColour(o.colour),
    width: Math.min(HAIRLINE, o.width ?? HAIRLINE), alpha };
}

function ellipse(s: Size, pad: number): Pt[] {
  return Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return { x: s.width / 2 + Math.cos(a) * (s.width / 2 - pad),
      y: s.height / 2 + Math.sin(a) * (s.height / 2 - pad) };
  });
}

// Paint one border or outline frame for time t (seconds).
function paintLoop(ctx: Ctx2, s: Size, o: ElectricOpts, t: number) {
  const amp = o.amp ?? 3, pad = amp + 3, seed = o.seed ?? 1;
  ctx.clearRect(0, 0, s.width, s.height);
  const pts = o.kind === "border"
    ? borderPoints(s.width - 2 * pad, s.height - 2 * pad, o.radius ?? 16,
      seed, t, amp)
    : outlinePoints(o.shape ?? ellipse(s, pad), seed, t, amp);
  const off = o.kind === "border" ? pad : 0;
  drawLoop(ctx, pts, look(o, 1), off, off);
}

function ends(s: Size, o: ElectricOpts): [Pt, Pt] {
  const f = o.from ?? { x: 0.5, y: 0 }, g = o.to ?? { x: 0.54, y: 1 };
  return [{ x: f.x * s.width, y: f.y * s.height },
    { x: g.x * s.width, y: g.y * s.height }];
}

class Runner implements Electric {
  frames = 0; strikes = 0; running: boolean; strikeLog: number[] = [];
  private paused = false;
  private segs: Seg[] = []; private born = -1e9; private id = 0;
  private gov = new FlashGovernor(); private r: () => number;
  private from: Pt; private to: Pt; private next: number;
  private t0: number; private seed: number;
  constructor(private ctx: Ctx2, private size: Size,
    private o: ElectricOpts, readonly tier: ElectricTier,
    private deps: Deps) {
    this.seed = o.seed ?? 1; this.r = rng(this.seed ^ 0x9e37);
    [this.from, this.to] = ends(size, o);
    this.t0 = deps.now(); this.next = this.t0 + 400;
    this.running = tier === "live";
    if (tier === "still") this.still(); else this.id = deps.raf(this.loop);
  }
  strike(): boolean {
    if (!this.running || this.paused || this.o.kind !== "bolt") {
      return false;
    }
    const now = this.deps.now();
    if (!this.gov.allow(now)) return false;
    this.segs = makeBolt(this.seed + this.strikes * 7919, this.from, this.to);
    this.born = now; this.strikes++; this.strikeLog.push(now);
    return true;
  }
  stop() { this.running = false; this.deps.caf(this.id); }
  resize() {
    [this.from, this.to] = ends(this.size, this.o);
    this.segs = [];
    if (this.tier === "still") this.still();
  }
  pause() {
    if (!this.running || this.paused) return;
    this.paused = true; this.deps.caf(this.id);
  }
  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false; this.id = this.deps.raf(this.loop);
  }
  private still() {
    this.frames = 1; this.born = -1e9;
    if (this.o.kind !== "bolt") {
      return paintLoop(this.ctx, this.size, this.o, 0);
    }
    this.segs = makeBolt(this.seed, this.from, this.to); this.strikes = 1;
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    drawSegs(this.ctx, this.segs, look(this.o, 1));
  }
  private bolt(now: number) {
    const [lo, hi] = this.o.gapMs ?? [1400, 3200];
    if (now >= this.next) {
      this.strike(); this.next = now + lo + this.r() * (hi - lo);
    }
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    const a = Math.exp(-(now - this.born) / ((this.o.decayMs ?? 450) / 3));
    if (a > 0.03) drawSegs(this.ctx, this.segs, look(this.o, a));
  }
  private loop = (now: number) => {
    if (!this.running || this.paused) return;
    this.frames++;
    if (this.o.kind === "bolt") this.bolt(now);
    else paintLoop(this.ctx, this.size, this.o, (now - this.t0) / 1000);
    this.id = this.deps.raf(this.loop);
  };
}

export function createElectric(ctx: Ctx2, size: Size, opts: ElectricOpts,
  env: Env, deps: Deps = browserDeps()): Electric {
  return new Runner(ctx, size, opts, electricTier(env), deps);
}

// The backing store at the screen's density, drawn in CSS pixels.
function fit(canvas: HTMLCanvasElement, size: Size): CanvasRenderingContext2D {
  const dpr = ratio(2);
  canvas.width = Math.round(size.width * dpr);
  canvas.height = Math.round(size.height * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Wire it to a canvas: sizes the backing store and picks the tier.
export function mountElectric(canvas: HTMLCanvasElement, opts: ElectricOpts,
  env: Env = detectEnv()): Electric {
  const size = { width: canvas.clientWidth || canvas.width,
    height: canvas.clientHeight || canvas.height };
  const e = createElectric(fit(canvas, size), size, opts, env);
  // A canvas with no CSS size takes its box from the store just set;
  // watching that one would grow it without end.
  const unwatch = canvas.clientWidth !== size.width ? () => undefined :
    watchSize(canvas, () => {
      size.width = canvas.clientWidth; size.height = canvas.clientHeight;
      fit(canvas, size);
      e.resize();
    });
  // Nothing is drawn, and no timer runs, while the canvas is off screen.
  const io = e.tier === "still" || typeof IntersectionObserver === "undefined"
    ? null : new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting)) e.resume(); else e.pause();
    });
  io?.observe(canvas);
  const stop = e.stop.bind(e);
  e.stop = () => { unwatch(); io?.disconnect(); stop(); };
  return e;
}
