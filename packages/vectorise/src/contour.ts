// The outlines of a mask: every boundary between ink and ground, walked
// along pixel edges with the ink on the right, then lightly smoothed to
// take the pixel stairs out.
import type { Mask } from "./mask";

export type Pt = { x: number; y: number };

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

export function outlines(m: Mask): Pt[][] {
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < m.w
    && y < m.h && m.d[y * m.w + x] === 1;
  const next = new Map<string, number[]>();
  const add = (x: number, y: number, dir: number) => {
    const k = `${x},${y}`;
    next.set(k, [...(next.get(k) ?? []), dir]);
  };
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      if (!at(x, y)) continue;
      if (!at(x, y - 1)) add(x, y, 0);
      if (!at(x + 1, y)) add(x + 1, y, 1);
      if (!at(x, y + 1)) add(x + 1, y + 1, 2);
      if (!at(x - 1, y)) add(x, y + 1, 3);
    }
  }
  const out: Pt[][] = [];
  for (const [key, dirs] of next) {
    while (dirs.length) out.push(walk(next, key));
  }
  return out;
}

function walk(next: Map<string, number[]>, start: string): Pt[] {
  const ring: Pt[] = [];
  let [x, y] = start.split(",").map(Number) as [number, number];
  let dirs = next.get(start)!;
  let dir = dirs.pop()!;
  for (;;) {
    ring.push({ x, y });
    x += DIRS[dir]![0];
    y += DIRS[dir]![1];
    dirs = next.get(`${x},${y}`) ?? [];
    if (!dirs.length) return ring;
    // turn right first, so two shapes touching at a corner stay apart
    const pick = [1, 0, 3].map((t) => (dir + t) % 4)
      .find((d) => dirs.includes(d));
    if (pick === undefined) return ring;
    dirs.splice(dirs.indexOf(pick), 1);
    dir = pick;
  }
}

export function smooth(ring: Pt[], reach = 2): Pt[] {
  const n = ring.length;
  return ring.map((_, i) => {
    let x = 0, y = 0;
    for (let k = -reach; k <= reach; k++) {
      const p = ring[(i + k + n) % n]!;
      x += p.x;
      y += p.y;
    }
    return { x: x / (2 * reach + 1), y: y / (2 * reach + 1) };
  });
}
