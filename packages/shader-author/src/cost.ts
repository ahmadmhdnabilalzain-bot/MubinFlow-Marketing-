// A static estimate of what a pass costs a pixel, before it is ever
// compiled: loops are counted by their literal bounds, and noise and
// texture reads by weight times the loops around them. It cannot see
// a loop hidden in a helper that is called many times; the measured
// frame time (judge.ts) is the second line for that.
import type { Refusal } from "./types";

export const MAX_TRIP = 64;
export const MAX_UNITS = 400;
const WEIGHT: Record<string, number> = { fbm: 5, vn: 1, vp: 1,
  texture: 1, prev: 1 };

type Loop = { from: number; to: number; trip: number };

/** Source with comments blanked, same length so positions hold. */
export function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, (m) => " ".repeat(m.length));
}

function trip(head: string): number | null {
  const init = /=\s*(-?[\d.]+)\s*;/.exec(head);
  const cond = /(<=|<)\s*(-?[\d.]+)\s*;/.exec(head);
  if (!init || !cond) return null;
  const step = /\+=\s*([\d.]+)/.exec(head);
  const span = Number(cond[2]) - Number(init[1]);
  const n = Math.ceil(span / (step ? Number(step[1]) : 1))
    + (cond[1] === "<=" ? 1 : 0);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function bodyEnd(src: string, at: number): number {
  let i = at;
  while (/\s/.test(src[i] ?? "")) i++;
  if (src[i] !== "{") return src.indexOf(";", i) + 1 || src.length;
  let depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    if (src[i] === "}" && --depth === 0) return i + 1;
  }
  return src.length;
}

export type Scan = { loops: Loop[]; bad: Refusal | null };

export function scanLoops(src: string): Scan {
  const loops: Loop[] = [];
  if (/\b(while|do)\b/.test(src)) return { loops, bad: { code:
    "unbounded-loop", message: "while and do loops are not allowed" } };
  for (const m of src.matchAll(/\bfor\s*\(([^)]*)\)/g)) {
    const n = trip(m[1]!);
    if (n === null || n > MAX_TRIP) return { loops, bad: { code:
      "unbounded-loop", message: n === null
        ? "a for loop needs literal bounds, like i<8"
        : `a for loop runs ${n} steps; the most allowed is ${MAX_TRIP}` } };
    const from = m.index! + m[0].length;
    loops.push({ from, to: bodyEnd(src, from), trip: n });
  }
  return { loops, bad: null };
}

export function estimate(src: string): number {
  const { loops } = scanLoops(src);
  const mult = (at: number) => loops.filter((l) => at >= l.from
    && at < l.to).reduce((m, l) => m * l.trip, 1);
  let units = loops.reduce((s, l) => s + l.trip * mult(l.from - 1), 0);
  for (const m of src.matchAll(/\b(fbm|vn|vp|texture|prev)\s*\(/g))
    units += WEIGHT[m[1]!]! * mult(m.index!);
  return units;
}

export function checkCost(body: string, name: string): Refusal | null {
  const src = stripComments(body);
  const { bad } = scanLoops(src);
  if (bad) return { code: bad.code, message: `${name}: ${bad.message}` };
  const units = estimate(src);
  return units > MAX_UNITS ? { code: "heavy-static", message:
    `${name}: about ${units} noise reads a pixel; the most is ${MAX_UNITS}` }
    : null;
}
