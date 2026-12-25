// The box round a set of points.
import type { V3 } from "./vec";

export interface Bounds { min: V3; max: V3; size: V3; center: V3 }

export function bounds(vs: V3[]): Bounds {
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const v of vs) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k]!, v[k]!);
      max[k] = Math.max(max[k]!, v[k]!);
    }
  }
  const size: V3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  return { min, max, size,
    center: [min[0] + size[0] / 2, min[1] + size[1] / 2,
      min[2] + size[2] / 2] };
}

/** Surface area of a mesh made of planar faces (for checks). */
