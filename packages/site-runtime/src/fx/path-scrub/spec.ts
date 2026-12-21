// Pure rules for the path scrub: no DOM, so tests prove each one.
// A beam is an SVG path drawn, and a marker carried along it, as the
// reader scrolls. The path comes from real positions on the page (a
// timeline's milestones), never from a hand-drawn shape (4sf).
import { crossProgress } from "../../scroll/math";
import { spanT, type Span } from "../../scroll-timeline/spec";

export type Point = readonly [number, number];

// Draw progress of a path whose box sits at `top` with `height`, in a
// view `viewH` tall: the share of the beam drawn, 0..1.
export const beamProgress = (top: number, height: number, viewH: number,
  span: Span): number => spanT(crossProgress(top, height, viewH), span);

// Dash offset that shows the first `p` of a path `len` long.
export const dashOffset = (len: number, p: number): number =>
  len * (1 - Math.min(1, Math.max(0, p)));

const n = (v: number): string => `${+v.toFixed(2)}`;

// Smooth path through points, top to bottom: an S-curve between each
// pair. In a right-to-left page every x is mirrored across `width`, so
// the beam starts on the right.
export function pathThrough(points: readonly Point[], width: number,
  rtl: boolean): string {
  const at = (p: Point): Point => [rtl ? width - p[0] : p[0], p[1]];
  const pts = points.map(at);
  if (pts.length === 0) return "";
  let d = `M${n(pts[0]![0])} ${n(pts[0]![1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    const my = (y0 + y1) / 2;
    d += `C${n(x0)} ${n(my)} ${n(x1)} ${n(my)} ${n(x1)} ${n(y1)}`;
  }
  return d;
}

// How many numbers each command takes, and which of them are x.
const ARGS: Record<string, number> = {
  M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0,
};

// Mirror a path across a vertical line at x = width / 2. Relative
// commands only flip direction; absolute ones also move across.
export function mirrorPathD(d: string, width: number): string {
  const out: string[] = [];
  const re = /([a-zA-Z])([^a-zA-Z]*)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    const cmd = m[1]!;
    const up = cmd.toUpperCase();
    const abs = cmd === up;
    const nums = (m[2]!.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [])
      .map(Number);
    const k = ARGS[up] ?? 0;
    const flip = (x: number): number => abs ? width - x : -x;
    for (let i = 0; k > 0 && i + k <= nums.length; i += k) {
      if (up === "H") nums[i] = flip(nums[i]!);
      else if (up === "A") {
        nums[i + 2] = -nums[i + 2]!;
        nums[i + 4] = 1 - nums[i + 4]!;
        nums[i + 5] = flip(nums[i + 5]!);
      } else if (up !== "V") {
        for (let j = 0; j < k; j += 2) nums[i + j] = flip(nums[i + j]!);
      }
    }
    out.push(cmd + nums.map(n).join(" "));
  }
  return out.join("");
}
