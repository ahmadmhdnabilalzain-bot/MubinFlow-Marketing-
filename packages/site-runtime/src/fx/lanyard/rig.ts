// The lanyard rig: a pinned anchor, a chain of light links held at a
// fixed length, and a badge hung from the last link. Written for this
// page, with no physics engine: position-based constraints solved many
// times a step, then one exact pass so the rope never stretches. Motion
// stays in the plane of the page; the badge swings as a rigid rod under
// its rope end and may turn about its own axis (yaw). World units are
// metres, y is up, the anchor sits at the origin and the rope hangs
// towards -y.
import { GRAVITY, MAX_SPIN, MAX_THROW, STEP, type Pose, type Rig,
  type RigOptions, DEFAULT_RIG } from "./rig-config";

export * from "./rig-config";

interface Dot { x: number; y: number; vx: number; vy: number;
  ox: number; oy: number; w: number }   // w: inverse mass
const dot = (x: number, y: number, w: number): Dot =>
  ({ x, y, vx: 0, vy: 0, ox: x, oy: y, w });

const ITER = 24;
const REST = 0.35;             // the share of speed a wall gives back
const clampTo = (n: number, m: number) => Math.max(-m, Math.min(m, n));

/** Pull two dots to the rest distance, the lighter one moving more. */
function join(a: Dot, b: Dot, rest: number): void {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy), s = a.w + b.w;
  if (d === 0 || s === 0) return;
  const k = (d - rest) / d / s;
  a.x += dx * k * a.w; a.y += dy * k * a.w;
  b.x -= dx * k * b.w; b.y -= dy * k * b.w;
}
/** Put `b` exactly `rest` from `a`, along the line between them. */
function hold(a: Dot, b: Dot, rest: number): void {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  b.x = a.x + dx / d * rest; b.y = a.y + dy / d * rest;
}
function capSpeed(d: Dot): void {
  const s = Math.hypot(d.vx, d.vy);
  if (s > MAX_THROW) { d.vx *= MAX_THROW / s; d.vy *= MAX_THROW / s; }
}

export function createRig(opts: RigOptions = DEFAULT_RIG): Rig {
  const seg = opts.length / opts.links;
  const { w: bw, h } = opts.badgeHalf;
  const rope: Dot[] = [dot(0, 0, 0)];          // the anchor is fixed
  for (let i = 1; i <= opts.links; i++) rope.push(dot(0, -seg * i, 1));
  const top = rope[rope.length - 1]!;          // where the badge hangs
  const mid = dot(0, -opts.length - h, 1 / 20); // the badge's centre
  const free = [...rope.slice(1), mid];
  const box: [Dot, number][] = opts.bounds ? [
    [mid, Math.max(0.05, opts.bounds - bw)], [top, opts.bounds]] : [];
  let target: { x: number; y: number } | null = null;
  let yaw = 0, yawRate = 0, roll = 0, rollRate = 0;
  const reach = (opts.length + h) * 0.96;   // the pointer cannot pull further
  const within = (x: number, y: number) => {
    const d = Math.hypot(x, y), k = d > reach ? reach / d : 1;
    return { x: x * k, y: y * k };
  };
  const rollNow = () => Math.atan2(top.x - mid.x, mid.y - top.y);

  function forces(): void {
    for (const d of free) {
      d.vy += GRAVITY * STEP;
      const damp = Math.exp(-(d === mid ? 2.2 : 2) * STEP);
      d.vx *= damp; d.vy *= damp;
    }
    if (target) {
      mid.vx += (60 * (target.x - mid.x) - 11 * mid.vx) * STEP;
      mid.vy += (60 * (target.y - mid.y) - 11 * mid.vy) * STEP;
    }
    yawRate += (-9 * yaw - 5 * yawRate) * STEP;   // faces front again
    yaw += yawRate * STEP;
  }
  function solve(): void {
    for (const d of free) {
      d.ox = d.x; d.oy = d.y; d.x += d.vx * STEP; d.y += d.vy * STEP;
    }
    for (let n = 0; n < ITER; n++) {
      for (let i = 1; i < rope.length; i++) join(rope[i - 1]!, rope[i]!, seg);
      join(top, mid, h);
    }
    // one exact pass: the rope's length never stretches, whatever pulls
    for (let i = 1; i < rope.length; i++) hold(rope[i - 1]!, rope[i]!, seg);
    hold(top, mid, h);
  }
  /** Keep the badge in the box; returns each dot's speed into a wall. */
  function walls(): number[] {
    return box.map(([d, lim]) => {
      const into = Math.abs(d.x) > lim ? Math.abs(d.x - d.ox) / STEP : 0;
      d.x = clampTo(d.x, lim);
      return into;
    });
  }
  function speeds(hit: number[]): void {
    for (const d of free) {
      d.vx = (d.x - d.ox) / STEP; d.vy = (d.y - d.oy) / STEP;
    }
    box.forEach(([d, lim], i) => {   // a wall gives back part of the speed
      if (hit[i]! > 0 && Math.abs(d.x) >= lim) {
        d.vx = -Math.sign(d.x) * hit[i]! * REST;
      }
    });
    free.forEach(capSpeed);          // nothing goes faster than a throw
  }
  const spin = (v: number) => clampTo(v, MAX_SPIN);

  const rig: Rig = {
    opts,
    get dragging() { return target !== null; },
    step() {
      const before = roll;
      forces(); solve(); speeds(walls());
      roll = rollNow();
      rollRate = (roll - before) / STEP;
    },
    stepFor(sec) {
      for (let n = Math.round(sec / STEP); n > 0; n--) rig.step();
    },
    grab(x, y) { target = within(x, y); },
    drag(x, y) { if (target) target = within(x, y); },
    release() { target = null; yawRate = spin(mid.vx * 0.9); },
    throwAt(vx, vy) {
      target = null;
      top.vx = mid.vx = vx; top.vy = mid.vy = vy;
      yawRate = spin(vx * 0.9);
      capSpeed(top); capSpeed(mid);
    },
    nudge(dx) { mid.vx += dx; top.vx += dx; },
    pose(): Pose { return { x: mid.x, y: mid.y, roll: rollNow(), yaw }; },
    ropePoints() {
      return [{ x: 0, y: 0 }, ...rope.slice(1).map((d) =>
        ({ x: d.x, y: d.y }))];
    },
    ropeLength() {
      const p = rig.ropePoints();
      let s = 0;
      for (let i = 1; i < p.length; i++) {
        s += Math.hypot(p[i]!.x - p[i - 1]!.x, p[i]!.y - p[i - 1]!.y);
      }
      return s;
    },
    speed() { return Math.hypot(mid.vx, mid.vy); },
    settled() {
      return !target && rig.speed() < 0.03
        && Math.hypot(yawRate, rollRate) < 0.1;
    },
    dispose() { target = null; },
  };
  return rig;
}
