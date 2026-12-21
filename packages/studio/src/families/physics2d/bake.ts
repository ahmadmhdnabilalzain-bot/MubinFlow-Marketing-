// Bakes a drop: runs the 2D solver once, frame by frame, and keeps
// every pose. Replay is a table read, so a frame never depends on the
// frames before it and a re-render gives the same picture.
import RAPIER from '@dimforge/rapier2d-compat';
import { type BodySpec, type Pose, SCALE, hexPoints, spawn } from './bodies';

/** The solver's engine starts in the background. A top-level await
 * here would stop the page bundle (an IIFE) from building at all. The
 * page waits on `__studioWait`; a script awaits `engineReady`. */
export const engineReady: Promise<void> = RAPIER.init();
let ready = false;
engineReady.then(() => { ready = true; }, () => undefined);
const wait = globalThis as { __studioWait?: Promise<unknown>[] };
(wait.__studioWait ??= []).push(engineReady);

export interface BakeConfig {
  seed: number;
  count: number;
  width: number;
  /** Walls of the bin: x of its left and right sides, px. */
  left: number;
  right: number;
  height: number;
  frames: number;
  fps: number;
  gravity: number;
  bounce: number;
  palette: readonly string[];
}

export interface Bake {
  key: string;
  specs: BodySpec[];
  /** poses[frame][body] */
  poses: Pose[][];
}

const SUBSTEPS = 4;
/** A render holds a few configs; a long batch must not hold them all. */
export const MAX_BAKES = 16;
const cache = new Map<string, Bake>();
export const cacheSize = (): number => cache.size;
export const stats = { runs: 0 };

export const keyOf = (c: BakeConfig): string => JSON.stringify(c);

function collider(s: BodySpec, bounce: number): RAPIER.ColliderDesc {
  const h = s.half / SCALE;
  const d = s.kind === 'circle' ? RAPIER.ColliderDesc.ball(h)
    : s.kind === 'box' ? RAPIER.ColliderDesc.cuboid(h, h)
      : RAPIER.ColliderDesc.convexHull(new Float32Array(
        hexPoints(h).flat()))!;
  return d.setRestitution(bounce).setFriction(0.8);
}

function wall(
  world: RAPIER.World, cx: number, cy: number, hx: number, hy: number,
): void {
  const b = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(cx / SCALE, cy / SCALE));
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(hx / SCALE, hy / SCALE).setFriction(0.8), b);
}

function build(c: BakeConfig, specs: BodySpec[]) {
  const world = new RAPIER.World({ x: 0, y: c.gravity });
  world.timestep = 1 / (c.fps * SUBSTEPS);
  world.integrationParameters.numSolverIterations = 12;
  const t = 200;
  wall(world, c.width / 2, c.height + t, c.width, t);
  wall(world, c.left - t, c.height / 2 - 2000, t, c.height + 2000);
  wall(world, c.right + t, c.height / 2 - 2000, t, c.height + 2000);
  const bodies = specs.map((s) => {
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setLinearDamping(0.4).setAngularDamping(0.8).setCcdEnabled(true)
      .setTranslation(s.x / SCALE, s.y / SCALE).setRotation(s.angle));
    world.createCollider(collider(s, c.bounce), b);
    return b;
  });
  return { world, bodies };
}

const pose = (b: RAPIER.RigidBody): Pose => ({
  x: b.translation().x * SCALE, y: b.translation().y * SCALE,
  angle: b.rotation(),
});

/** The bake of `c`, run once and then served from the cache. */
export function bake(c: BakeConfig): Bake {
  const key = keyOf(c);
  const hit = cache.get(key);
  if (hit) return hit;
  if (!ready) {
    throw new Error('physics2d: the solver is still starting; wait for '
      + 'engineReady before the first frame');
  }
  stats.runs += 1;
  const specs = spawn(c.count, c.seed, c.left, c.right, c.palette);
  const { world, bodies } = build(c, specs);
  const poses: Pose[][] = [bodies.map(pose)];
  for (let f = 1; f < c.frames; f++) {
    for (let k = 0; k < SUBSTEPS; k++) world.step();
    poses.push(bodies.map(pose));
  }
  world.free();
  const out = { key, specs, poses };
  cache.set(key, out);
  if (cache.size > MAX_BAKES) {
    cache.delete(cache.keys().next().value as string);
  }
  return out;
}

export const clearBakes = (): void => cache.clear();
