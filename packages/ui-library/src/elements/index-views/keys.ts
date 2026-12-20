import type { Dir, IndexView } from "./types";

/** Which item gets focus after a key, or null when the key is not ours.
 * Vertical moves with up and down; horizontal with left and right (right
 * to left reverses them); the grid moves in both, by `cols` for a row.
 * Home and End go to the ends. The ends stop; they do not wrap. */
export function nextIndex(key: string, i: number, n: number,
  view: IndexView, dir: Dir, cols = 1): number | null {
  if (n <= 0) return null;
  const last = n - 1;
  const clamp = (x: number) => Math.min(last, Math.max(0, x));
  if (key === "Home") return 0;
  if (key === "End") return last;
  const side = dir === "rtl" ? -1 : 1;
  const step: Record<string, number | undefined> = {};
  if (view !== "horizontal") {
    step["ArrowDown"] = view === "grid" ? cols : 1;
    step["ArrowUp"] = view === "grid" ? -cols : -1;
  }
  if (view !== "vertical") {
    step["ArrowRight"] = side;
    step["ArrowLeft"] = -side;
  }
  const d = step[key];
  return d === undefined ? null : clamp(i + d);
}
