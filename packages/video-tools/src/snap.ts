import type { BeatGrid } from "./schema";

export type Snap = {
  from: number;
  to: number;
  moved: number;
  on: "downbeat" | "beat" | "none";
};

function nearest(t: number, grid: number[]) {
  let best: number | undefined;
  for (const g of grid) {
    if (best === undefined || Math.abs(g - t) < Math.abs(best - t)) {
      best = g;
    }
  }
  return best;
}

/**
 * Move each cut to the nearest beat so edits land on the music. A
 * downbeat wins if it is within `slackS` of the nearest beat's distance.
 * A cut with no beat inside `toleranceS` stays where it is.
 */
export function snapCuts(cuts: number[], grid: BeatGrid,
  o: { toleranceS?: number; slackS?: number } = {}): Snap[] {
  const tol = o.toleranceS ?? 0.25;
  const slack = o.slackS ?? 0.08;
  return cuts.map((from) => {
    const b = nearest(from, grid.beats);
    const d = nearest(from, grid.downbeats);
    const inTol = (x?: number): x is number =>
      x !== undefined && Math.abs(x - from) <= tol;
    const pickDown = inTol(d) && (!inTol(b) ||
      Math.abs(d - from) <= Math.abs(b - from) + slack);
    if (pickDown) return move(from, d, "downbeat");
    if (inTol(b)) return move(from, b, "beat");
    return { from, to: from, moved: 0, on: "none" as const };
  });
}

function move(from: number, to: number, on: "downbeat" | "beat"): Snap {
  return { from, to, moved: Math.round((to - from) * 1000) / 1000, on };
}
