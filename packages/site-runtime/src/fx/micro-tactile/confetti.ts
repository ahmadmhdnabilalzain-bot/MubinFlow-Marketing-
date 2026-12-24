// A short burst of paper. It is decoration only: aria-hidden, never
// takes a click, removes itself when done, and under reduced motion
// it draws nothing at all (the page confirms in words instead).
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
export interface Particle {
  x: number; y: number; vx: number; vy: number;
  rot: number; vr: number; size: number; colour: number;
}

// A small seeded generator so a test gets the same burst every time.
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function planConfetti(count: number, seed: number, reduced: boolean,
  colours = 5): Particle[] {
  if (reduced || count <= 0) return [];
  const r = rng(seed);
  return Array.from({ length: Math.min(count, 300) }, () => {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6, v = 280 + r() * 380;
    return { x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      rot: r() * 6.28, vr: (r() - 0.5) * 14, size: 5 + r() * 6,
      colour: Math.floor(r() * colours) };
  });
}

// Advance one particle by dt seconds: gravity pulls, the air drags.
export function stepParticle(p: Particle, dt: number): Particle {
  const drag = Math.exp(-1.6 * dt);
  const vx = p.vx * drag, vy = p.vy * drag + 900 * dt;
  return { ...p, x: p.x + vx * dt, y: p.y + vy * dt, vx, vy,
    rot: p.rot + p.vr * dt };
}

export interface BurstOpts {
  x: number; y: number; count?: number; seed?: number; reduced?: boolean;
  colours?: string[]; seconds?: number;
}
export interface Burst { count: number; done: Promise<void>; cancel(): void }

const BRAND = ["#c8a24a", "#14213d", "#e9edf3", "#8a6d1f", "#3b5b92"];

export function burst(doc: Document, o: BurstOpts): Burst {
  const reduced = o.reduced ??
    doc.defaultView!.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ps = planConfetti(o.count ?? 90, o.seed ?? 7, reduced);
  if (!ps.length) return { count: 0, done: Promise.resolve(), cancel() {} };
  const cv = doc.createElement("canvas");
  cv.setAttribute("aria-hidden", "true"); cv.dataset["mtConfetti"] = "";
  cv.style.cssText = "position:fixed;inset:0;inline-size:100%;" +
    "block-size:100%;pointer-events:none;z-index:2147483000";
  const win = doc.defaultView!;
  cv.width = win.innerWidth; cv.height = win.innerHeight;
  doc.body.append(cv);
  return run(cv, ps, o, o.colours ?? BRAND);
}

function run(cv: HTMLCanvasElement, ps0: Particle[], o: BurstOpts,
  colours: string[]): Burst {
  const g = cv.getContext("2d")!, life = (o.seconds ?? 2.2) * 1000;
  let ps = ps0.map((p) => ({ ...p, x: o.x, y: o.y }));
  let raf = 0, last = performance.now(), stop = () => {};
  const done = new Promise<void>((res) => { stop = res; });
  const t0 = last;
  const frame = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    ps = ps.map((p) => stepParticle(p, dt));
    g.clearRect(0, 0, cv.width, cv.height);
    for (const p of ps) {
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      g.fillStyle = colours[p.colour % colours.length]!;
      g.globalAlpha = Math.max(0, 1 - (t - t0) / life);
      g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); g.restore();
    }
    if (t - t0 < life) raf = nextFrame(frame); else cancel();
  };
  const cancel = () => { stopFrame(raf); cv.remove(); stop(); };
  raf = nextFrame(frame);
  return { count: ps.length, done, cancel };
}
