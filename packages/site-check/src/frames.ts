// The scroll frames of a check: of every width the tour shoots, the
// narrowest and the widest keep a few, evenly spread, the first and
// the last always. The rest are dropped as they come, so no more than
// a handful of pictures is ever held.
import type { CheckFrame } from "./types";

const MAX_BYTES = 1_500_000;

export type Collector = {
  onShot(png: Buffer, width: number, y: number): void;
  take(): { frames: CheckFrame[]; notes: string[] };
};

/** Evenly spread picks of `n` from `len`, first and last included. */
export function spread(len: number, n: number): number[] {
  if (len <= n) return [...Array(len).keys()];
  if (n <= 1) return n === 1 ? [0] : [];
  return [...new Set(Array.from({ length: n },
    (_, i) => Math.round(i * (len - 1) / (n - 1))))];
}

export function collector(widths: readonly number[], per: number):
  Collector {
  const kept = [Math.min(...widths), Math.max(...widths)];
  const all = new Map<number, { y: number; png: Buffer }[]>();
  return {
    onShot(png, width, y) {
      if (!kept.includes(width)) return;
      const list = all.get(width) ?? [];
      list.push({ y, png });
      all.set(width, list);
    },
    take() {
      const frames: CheckFrame[] = [];
      const notes: string[] = [];
      for (const width of [...new Set(kept)]) {
        const list = all.get(width) ?? [];
        for (const i of spread(list.length, per)) {
          const f = list[i] as { y: number; png: Buffer };
          if (f.png.length > MAX_BYTES) {
            notes.push(`${width}px frame at ${f.y}: too heavy, left out`);
            continue;
          }
          frames.push({ width, fromTop: f.y, bytes: f.png,
            extension: "png" });
        }
      }
      return { frames, notes };
    },
  };
}
