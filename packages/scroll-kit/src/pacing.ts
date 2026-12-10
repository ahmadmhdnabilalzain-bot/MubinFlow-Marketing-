// Pacing: how much scrolling each part of the film gets. Pacing is
// separate from clip length: a six-second clip can span several
// screens. A piecewise map gives more distance to important motion
// and holds (one frame over an interval) so text can be read. Source:
// pack file motion-design/repo-patterns.md section 5, read 2026-12-10.
import { z } from "zod";
import { no, type Result } from "./types";

/** `distance` is in viewport heights of scrolling. `from` equal to
 * `to` is a hold: one frame while the reader reads. */
export const Beat = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  distance: z.number().min(0.1).max(20),
  from: z.number().int().min(0),
  to: z.number().int().min(0),
  copy: z.string().max(400).optional(),
});
export type Beat = z.infer<typeof Beat>;

export type Stop = { id: string; start: number; len: number;
  from: number; to: number; copy?: string };
export type Timeline = { frameCount: number; total: number;
  sectionVh: number; stops: Stop[] };
export type Issue = { level: "error" | "warn"; code: string; beat: string;
  message: string };

export const LIMITS = { holdReadable: 0.5, maxFramesPerVh: 90,
  sectionVh: [300, 800] as const };

export function buildTimeline(beats: Beat[], frameCount: number):
  Result<Timeline> {
  const ok = z.array(Beat).min(1).max(40).safeParse(beats);
  if (!ok.success) return no("bad-input", ok.error.message);
  if (!Number.isInteger(frameCount) || frameCount < 2)
    return no("bad-input", "frameCount is at least 2");
  const ids = new Set(beats.map((b) => b.id));
  if (ids.size !== beats.length) return no("bad-input", "beat ids repeat");
  const bad = beats.find((b) => b.from >= frameCount || b.to >= frameCount);
  if (bad) return no("bad-input", `${bad.id} names a frame past the end`);
  let at = 0;
  const stops = beats.map((b): Stop => {
    const s: Stop = { id: b.id, start: at, len: b.distance, from: b.from,
      to: b.to, ...(b.copy ? { copy: b.copy } : {}) };
    at += b.distance;
    return s;
  });
  const total = Math.round(at * 1000) / 1000;
  return { ok: true, value: { frameCount, total,
    sectionVh: Math.round((total + 1) * 100), stops } };
}

/** The frame for a scroll progress of 0 to 1: the same sums as the
 * page script, so a test can hold the two together. */
export function frameAt(t: Timeline, progress: number): number {
  const p = Math.min(1, Math.max(0, progress)) * t.total;
  let s = t.stops[t.stops.length - 1]!;
  for (const c of t.stops) if (p < c.start + c.len) { s = c; break; }
  const k = Math.min(1, Math.max(0, (p - s.start) / s.len));
  return Math.round(s.from + (s.to - s.from) * k);
}

export function beatAt(t: Timeline, progress: number): string {
  const p = Math.min(1, Math.max(0, progress)) * t.total;
  for (const c of t.stops) if (p < c.start + c.len) return c.id;
  return t.stops[t.stops.length - 1]!.id;
}

/** The faults a timeline can have; none of them stops a build, the
 * errors say the page would misbehave. */
export function lintTimeline(t: Timeline): Issue[] {
  const out: Issue[] = [];
  const add = (level: Issue["level"], code: string, beat: string,
    message: string) => out.push({ level, code, beat, message });
  t.stops.forEach((s, i) => {
    const hold = s.from === s.to;
    if (hold && s.copy && s.len < LIMITS.holdReadable)
      add("warn", "hold-short", s.id, "a hold with text is too short");
    const speed = Math.abs(s.to - s.from) / s.len;
    if (speed > LIMITS.maxFramesPerVh) add("warn", "too-fast", s.id,
      `${Math.round(speed)} frames per screen is more than a loader keeps up`);
    const next = t.stops[i + 1];
    if (next && Math.abs(next.from - s.to) > 1)
      add("warn", "jump", s.id, `jumps from frame ${s.to} to ${next.from}`);
  });
  const [lo, hi] = LIMITS.sectionVh;
  if (t.sectionVh < lo || t.sectionVh > hi) add("warn", "section-height",
    "-", `${t.sectionVh}vh is outside ${lo} to ${hi}vh`);
  return out;
}

/** One film from end to end, a short hold at each end. */
export function simpleTimeline(frameCount: number,
  o: { distance?: number; hold?: number; copy?: [string?, string?] } = {}):
  Result<Timeline> {
  const hold = o.hold ?? 0.5;
  const last = frameCount - 1;
  const c = (v?: string) => (v ? { copy: v } : {});
  return buildTimeline([
    { id: "open", distance: hold, from: 0, to: 0, ...c(o.copy?.[0]) },
    { id: "film", distance: o.distance ?? 4, from: 0, to: last },
    { id: "close", distance: hold, from: last, to: last, ...c(o.copy?.[1]) },
  ], frameCount);
}
