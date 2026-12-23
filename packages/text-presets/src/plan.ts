// A plan: the text cut into units, a start and length for each, and
// the from and to of each. A pure function of its input, so the same
// plan can be sampled in a test, drawn as CSS or rendered as a clip.
import {
  hasArabic, isCursive, splitGraphemes, splitWords,
} from "@payroll/marketing-site-runtime";
import { ease } from "./ease";
import { preset as lookup } from "./presets";
import type {
  Frame, Order, Plan, PlanOptions, Preset, Props, Timing, Unit,
} from "./types";

export const REST: Required<Props> = {
  opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, wipe: 1, blur: 0,
};

/** Joined scripts are cut at the word, never between letters. */
export function cut(text: string, cursive: boolean): Unit[] {
  return splitWords(text).flatMap((w, word) =>
    cursive ? [{ text: w, word, glyph: 0 }]
      : splitGraphemes(w).map((g, glyph) => ({ text: g, word, glyph })));
}

function seeded(text: string): () => number {
  let a = [...text].reduce((h, c) => (h * 31 + c.codePointAt(0)!) | 0, 7);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The place in the run of each unit, 0 for the first to move. */
export function ranks(n: number, order: Order, text: string): number[] {
  const mid = (n - 1) / 2;
  const key = (i: number): number => order === "first" ? i
    : order === "last" ? n - 1 - i
      : order === "centre" ? Math.abs(i - mid) + i * 1e-6
        : order === "edges" ? -Math.abs(i - mid) + i * 1e-6
          : 0;
  const rnd = seeded(text);
  const keys = Array.from({ length: n }, (_, i) =>
    order === "random" ? rnd() : key(i));
  const sorted = [...keys.keys()].sort((a, b) => keys[a]! - keys[b]!);
  const out = new Array<number>(n);
  sorted.forEach((unit, rank) => { out[unit] = rank; });
  return out;
}

function timings(n: number, p: Preset, o: PlanOptions, text: string):
  Timing[] {
  const start = o.start ?? 0;
  const dur = o.dur ?? p.dur;
  const each = o.each ?? p.each;
  return ranks(n, o.order ?? p.order, text).map((r) =>
    ({ start: start + r * each, dur }));
}

function span(t: Timing[], start: number): number {
  return Math.max(...t.map((x) => x.start + x.dur)) - start;
}

/** The same plan stretched so it ends `total` seconds after it starts,
 * or run `speed` times as fast. Order and shape are kept. */
export function retime(plan: Plan, o: { total?: number; speed?: number }):
  Plan {
  const k = o.total !== undefined ? o.total / span(plan.timings, plan.start)
    : 1 / (o.speed ?? 1);
  if (!(k > 0) || !Number.isFinite(k)) {
    throw new RangeError("a plan can only be retimed by a positive amount");
  }
  const timings = plan.timings.map((t) => ({
    start: plan.start + (t.start - plan.start) * k, dur: t.dur * k,
  }));
  return { ...plan, timings, end: plan.start + span(timings, plan.start) };
}

export function makePlan(text: string, id: string, o: PlanOptions = {}):
  Plan {
  const p = lookup(id);
  const cursive = isCursive(text);
  const units = cut(text, cursive);
  if (units.length === 0) throw new RangeError("a text preset needs text");
  const rtl = o.rtl ?? hasArabic(text);
  const sign = rtl ? -1 : 1;
  const frames: Frame[] = units.map((_, i) =>
    p.frame({ i, n: units.length, sign }));
  const t = timings(units.length, p, o, text);
  const start = o.start ?? 0;
  let plan: Plan = {
    preset: p, text, units, cursive, rtl, sign, timings: t, frames,
    mode: cursive ? "words" : "glyphs", start,
    end: start + span(t, start), reducedMotion: o.reducedMotion ?? false,
    options: o,
  };
  if (o.total !== undefined || o.speed !== undefined) {
    plan = retime(plan, o.total !== undefined ? { total: o.total }
      : { speed: o.speed! });
  }
  return plan;
}

const mix = (a: number, b: number, k: number): number =>
  k >= 1 ? b : a + (b - a) * k;

/** The look of unit `i` at second `t`. Under reduced motion it is the
 * whole line at every moment, for an "out" too: nothing moves. */
export function stateAt(plan: Plan, i: number, t: number): Required<Props> {
  const f = plan.frames[i]!;
  const tm = plan.timings[i]!;
  if (plan.reducedMotion) return { ...REST };
  const k = tm.dur <= 0 ? (t >= tm.start ? 1 : 0)
      : ease(plan.preset.ease, (t - tm.start) / tm.dur);
  const out = { ...REST };
  for (const key of Object.keys(REST) as (keyof Props)[]) {
    out[key] = mix(f.from[key] ?? REST[key], f.to[key] ?? REST[key], k);
  }
  return out;
}
