// Strand physics: hair, fur or grass as verlet chains. Each strand is a
// short chain of points, pinned at a root on a surface; wind, gravity
// and a pointer push the free points, a spring draws them back to the
// rest pose, and a few relaxation passes hold every link to its length.
// Pure numbers, no GPU, so the length and force rules are testable.

export type Surface =
  | { kind: "dome"; radius: number }
  | { kind: "plane"; width: number; depth: number };

export interface Roots { pos: Float32Array; normal: Float32Array }
export interface Wind { x: number; z: number; strength: number }
export interface Pointer {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  radius: number;      // world units
  strength: number;    // push away from the pointer
  push: number;        // how far the pointer's own motion drags a strand
  active: boolean;
}
export interface StrandOptions {
  count: number;
  points: number;      // points a strand, root included (at least 2)
  length: number;      // a strand's mean length, world units
  surface: Surface;
  seed: number;
  iterations: number;  // relaxation passes a step
  stiffness: number;   // spring back to the rest pose
  damping: number;     // 1 keeps all speed, 0 stops at once
  gravity: number;
}

export const STEP = 1 / 60;

// A small seeded generator, so a field is the same every time.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Where the strands start. A dome gives equal area to each root; a
// plane is a flat patch centred on the origin.
export function surfaceRoots(s: Surface, count: number, seed: number):
  Roots {
  const rand = rng(seed), pos = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (s.kind === "dome") {
      const y = rand(), a = rand() * Math.PI * 2, r = Math.sqrt(1 - y * y);
      const n = [r * Math.cos(a), y, r * Math.sin(a)] as const;
      for (let k = 0; k < 3; k++) {
        normal[i * 3 + k] = n[k]!; pos[i * 3 + k] = n[k]! * s.radius;
      }
    } else {
      pos[i * 3] = (rand() - 0.5) * s.width;
      pos[i * 3 + 2] = (rand() - 0.5) * s.depth;
      normal[i * 3 + 1] = 1;
    }
  }
  return { pos, normal };
}

export interface Strands {
  readonly count: number;
  readonly points: number;
  readonly pos: Float32Array;
  readonly prev: Float32Array;
  readonly roots: Roots;
  readonly seg: Float32Array;     // link length of each strand
  readonly shade: Float32Array;   // 0..1, a fixed variation each strand
  time: number;
  acc: number;     // clock time not yet spent on a step
  reset: () => void;
  step: (wind: Wind, pointer: Pointer) => void;
  advance: (dt: number, wind: Wind, pointer: Pointer) => number;
  maxLengthError: () => number;
}

// How the wind swells and drops, from the clock and the place.
export function gust(t: number, x: number, z: number): number {
  return 0.65 + 0.35 * Math.sin(t * 1.7 + x * 1.3 + z * 0.9) +
    0.15 * Math.sin(t * 4.1 + x * 2.7 - z * 1.9);
}

export function createStrands(o: StrandOptions): Strands {
  const { count } = o, points = Math.max(2, Math.round(o.points));
  const roots = surfaceRoots(o.surface, count, o.seed);
  const rand = rng(o.seed ^ 0x9e3779b9);
  const seg = new Float32Array(count), shade = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    seg[i] = (o.length * (0.7 + 0.6 * rand())) / (points - 1);
    shade[i] = rand();
  }
  const pos = new Float32Array(count * points * 3);
  const prev = new Float32Array(pos.length);
  const s: Strands = {
    count, points, pos, prev, roots, seg, shade, time: 0, acc: 0,
    reset() { s.time = 0; s.acc = 0; rest(s, pos); prev.set(pos); },
    step(wind, pointer) { advanceOne(s, o, wind, pointer); },
    advance(dt, wind, pointer) { return run(s, o, dt, wind, pointer); },
    maxLengthError: () => lengthError(s),
  };
  s.reset();
  return s;
}

// The rest pose: straight out along the root's normal.
function rest(s: Strands, out: Float32Array): void {
  for (let i = 0; i < s.count; i++) {
    for (let j = 0; j < s.points; j++) {
      const at = (i * s.points + j) * 3;
      for (let k = 0; k < 3; k++) {
        out[at + k] = s.roots.pos[i * 3 + k]! +
          s.roots.normal[i * 3 + k]! * s.seg[i]! * j;
      }
    }
  }
}

function run(s: Strands, o: StrandOptions, dt: number, wind: Wind,
  pointer: Pointer): number {
  s.acc += Math.min(dt, 1 / 20);
  let n = 0;
  while (s.acc >= STEP && n < 3) {
    advanceOne(s, o, wind, pointer); s.acc -= STEP; n++;
  }
  if (s.acc >= STEP) s.acc = 0;
  return n;
}

function advanceOne(s: Strands, o: StrandOptions, wind: Wind,
  pointer: Pointer): void {
  s.time += STEP;
  integrate(s, o, wind, pointer);
  // The surface pushes out first, the links have the last word.
  for (let it = 0; it < o.iterations; it++) {
    collide(s, o.surface); relax(s, true); relax(s, false);
  }
  if (o.iterations > 0) follow(s);
  pointer.vx *= 0.9; pointer.vy *= 0.9; pointer.vz *= 0.9;
}

function integrate(s: Strands, o: StrandOptions, wind: Wind,
  p: Pointer): void {
  const { pos, prev, points } = s, h2 = STEP * STEP, d = o.damping;
  const last = points - 1;
  for (let i = 0; i < s.count; i++) {
    for (let j = 1; j < points; j++) {
      const at = (i * points + j) * 3, u = j / last;
      const x = pos[at]!, y = pos[at + 1]!, z = pos[at + 2]!;
      const w = wind.strength * gust(s.time, x, z) * (0.3 + 0.7 * u);
      const ax = wind.x * w + pull(s, i, j, 0, x, o) + hit(p, x, y, z, 0);
      const ay = -o.gravity + pull(s, i, j, 1, y, o) + hit(p, x, y, z, 1);
      const az = wind.z * w + pull(s, i, j, 2, z, o) + hit(p, x, y, z, 2);
      let mx = (x - prev[at]!) * d + ax * h2;
      let my = (y - prev[at + 1]!) * d + ay * h2;
      let mz = (z - prev[at + 2]!) * d + az * h2;
      // No point travels more than half a link in a step, so the
      // relaxation can always catch up with it.
      const m = Math.sqrt(mx * mx + my * my + mz * mz), top = s.seg[i]! / 2;
      if (m > top) { const c = top / m; mx *= c; my *= c; mz *= c; }
      prev[at] = x; prev[at + 1] = y; prev[at + 2] = z;
      pos[at] = x + mx; pos[at + 1] = y + my; pos[at + 2] = z + mz;
    }
  }
}

// The spring to the rest pose, one axis.
function pull(s: Strands, i: number, j: number, k: number, v: number,
  o: StrandOptions): number {
  const goal = s.roots.pos[i * 3 + k]! +
    s.roots.normal[i * 3 + k]! * s.seg[i]! * j;
  return (goal - v) * o.stiffness;
}

// The pointer's push on one axis: away from it, and along its motion.
function hit(p: Pointer, x: number, y: number, z: number, k: number):
  number {
  if (!p.active) return 0;
  const dx = x - p.x, dy = y - p.y, dz = z - p.z;
  const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d >= p.radius) return 0;
  const f = (1 - d / p.radius) ** 2, away = d > 1e-6 ? 1 / d : 0;
  const dir = [dx, dy, dz][k]! * away, v = [p.vx, p.vy, p.vz][k]!;
  return dir * p.strength * f + v * p.push * f;
}

// No point may sink into the surface it grows from.
function collide(s: Strands, surface: Surface): void {
  for (let i = 0; i < s.count; i++) {
    for (let j = 1; j < s.points; j++) {
      keepOut(s.pos, (i * s.points + j) * 3, surface);
    }
  }
}

function keepOut(pos: Float32Array, at: number, s: Surface): void {
  if (s.kind === "plane") {
    if (pos[at + 1]! < 0) pos[at + 1] = 0;
    return;
  }
  const x = pos[at]!, y = pos[at + 1]!, z = pos[at + 2]!;
  const d = Math.sqrt(x * x + y * y + z * z);
  if (d < s.radius && d > 1e-6) {
    const k = s.radius / d;
    pos[at] = x * k; pos[at + 1] = y * k; pos[at + 2] = z * k;
  }
}

// One pass over every link, the root held still. Going down the chain
// and back up leaves no lag at the tip.
function relax(s: Strands, down: boolean): void {
  const { pos, points } = s;
  for (let i = 0; i < s.count; i++) {
    for (let n = 1; n < points; n++) {
      const j = down ? n : points - n, b = (i * points + j) * 3;
      link(pos, b - 3, b, s.seg[i]!, j === 1);
    }
  }
}

// Last, from the root out, each point is put exactly one link from the
// one before it, along the way the relaxation left it. Lengths are then
// exact however hard the pointer pushed, and the root never moves.
function follow(s: Strands): void {
  const { pos, points } = s;
  for (let i = 0; i < s.count; i++) {
    for (let j = 1; j < points; j++) {
      const b = (i * points + j) * 3;
      link(pos, b - 3, b, s.seg[i]!, true);
    }
  }
}

function link(pos: Float32Array, a: number, b: number, len: number,
  pinned: boolean): void {
  const dx = pos[b]! - pos[a]!, dy = pos[b + 1]! - pos[a + 1]!;
  const dz = pos[b + 2]! - pos[a + 2]!;
  const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d < 1e-9) return;
  const k = (d - len) / d, ka = pinned ? 0 : 0.5 * k;
  const kb = pinned ? k : 0.5 * k;
  pos[a] = pos[a]! + dx * ka; pos[a + 1] = pos[a + 1]! + dy * ka;
  pos[a + 2] = pos[a + 2]! + dz * ka;
  pos[b] = pos[b]! - dx * kb; pos[b + 1] = pos[b + 1]! - dy * kb;
  pos[b + 2] = pos[b + 2]! - dz * kb;
}

// Largest link error, as a share of the link's length.
function lengthError(s: Strands): number {
  let worst = 0;
  for (let i = 0; i < s.count; i++) {
    for (let j = 1; j < s.points; j++) {
      const b = (i * s.points + j) * 3, a = b - 3;
      const dx = s.pos[b]! - s.pos[a]!, dy = s.pos[b + 1]! - s.pos[a + 1]!;
      const dz = s.pos[b + 2]! - s.pos[a + 2]!;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      worst = Math.max(worst, Math.abs(d - s.seg[i]!) / s.seg[i]!);
    }
  }
  return worst;
}
