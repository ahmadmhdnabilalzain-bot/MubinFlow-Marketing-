// One continuous camera: keys of where it looks and how close, eased
// between, never cut. World items are placed through it.
import { inOut, lerp, mul, pose, type Mat } from './geom';
import type { Item } from './items';
import { HEIGHT, WIDTH } from './types';

export interface Key { f: number; x: number; y: number; z: number;
  rot?: number; /** frames the move from the last key takes */ d?: number }

export function cameraAt(keys: Key[], f: number): Mat {
  let cur: Key = keys[0] as Key;
  let prev: Key = cur;
  for (const k of keys) {
    if (k.f - (k.d ?? 0) > f) break;
    prev = cur;
    cur = k;
  }
  const d = cur.d ?? 0;
  const t = d ? inOut(f, cur.f - d, d) : 1;
  const x = lerp(prev.x, cur.x, t);
  const y = lerp(prev.y, cur.y, t);
  const z = lerp(prev.z, cur.z, t) * (1 + 0.012 * Math.sin(f / 40));
  const rot = lerp(prev.rot ?? 0, cur.rot ?? 0, t);
  return mul(pose(WIDTH / 2, HEIGHT / 2, rot, z), pose(-x, -y));
}

export const through = (cam: Mat, items: Item[]): Item[] =>
  items.map((it) => ({ ...it, m: mul(cam, it.m) }));
