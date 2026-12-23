// Text as points: the raster is sampled into a few thousand points,
// the points start scattered and a spring pulls each to its place in
// a letter. The pointer pushes them aside and they settle back. All
// state is flat typed arrays, stepped by pure functions.
import { rng } from "../../scenes/math";

type Rgba = Uint8ClampedArray | Uint8Array;

export function inkCount(rgba: Rgba, w: number, h: number): number {
  let n = 0;
  for (let i = 3; i < w * h * 4; i += 4) if (rgba[i]! >= 128) n++;
  return n;
}

// A grid step wide enough that the sample never passes `max`.
export function autoStep(ink: number, max: number): number {
  return Math.max(1, Math.ceil(Math.sqrt(ink / Math.max(1, max))));
}

// Returns x,y pairs in raster pixels. Never more than `max` points.
export function samplePoints(rgba: Rgba, w: number, h: number,
  max: number, seed = 7): Float32Array {
  const step = autoStep(inkCount(rgba, w, h), max), r = rng(seed);
  const out: number[] = [];
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
    const px = Math.min(w - 1, x + Math.floor(r() * step));
    const py = Math.min(h - 1, y + Math.floor(r() * step));
    if (rgba[(py * w + px) * 4 + 3]! >= 128 && out.length < max * 2) {
      out.push(px, py);
    }
  }
  return Float32Array.from(out);
}

export interface Swarm {
  n: number; pos: Float32Array; vel: Float32Array; tgt: Float32Array;
}

export function makeSwarm(tgt: Float32Array, w: number, h: number,
  seed = 11): Swarm {
  const n = tgt.length / 2, r = rng(seed);
  const pos = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    pos[i * 2] = r() * w; pos[i * 2 + 1] = r() * h;
  }
  return { n, pos, vel: new Float32Array(n * 2), tgt };
}

export interface Push { x: number; y: number; radius: number; force: number }

export function stepSwarm(s: Swarm, dt: number, push: Push | null): void {
  const d = Math.min(dt, 0.033), drag = Math.exp(-14 * d);
  for (let i = 0; i < s.n; i++) {
    const ix = i * 2, iy = ix + 1;
    let ax = (s.tgt[ix]! - s.pos[ix]!) * 60;
    let ay = (s.tgt[iy]! - s.pos[iy]!) * 60;
    if (push) {
      const dx = s.pos[ix]! - push.x, dy = s.pos[iy]! - push.y;
      const q = dx * dx + dy * dy;
      if (q < push.radius ** 2 && q > 1e-3) {
        const f = (1 - Math.sqrt(q) / push.radius) * push.force / Math.sqrt(q);
        ax += dx * f; ay += dy * f;
      }
    }
    s.vel[ix] = (s.vel[ix]! + ax * d) * drag;
    s.vel[iy] = (s.vel[iy]! + ay * d) * drag;
    s.pos[ix]! += s.vel[ix]! * d; s.pos[iy]! += s.vel[iy]! * d;
  }
}

// Mean distance of a point from its place, in raster pixels.
export function spread(s: Swarm): number {
  let sum = 0;
  for (let i = 0; i < s.n; i++) {
    sum += Math.hypot(s.tgt[i * 2]! - s.pos[i * 2]!,
      s.tgt[i * 2 + 1]! - s.pos[i * 2 + 1]!);
  }
  return s.n ? sum / s.n : 0;
}

export function drawSwarm(ctx: CanvasRenderingContext2D, s: Swarm,
  colour: string, size: number): void {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = colour;
  const o = size / 2;
  for (let i = 0; i < s.n; i++) {
    ctx.fillRect(s.pos[i * 2]! - o, s.pos[i * 2 + 1]! - o, size, size);
  }
}
