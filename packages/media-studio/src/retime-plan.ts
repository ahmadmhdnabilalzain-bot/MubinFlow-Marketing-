// The plan of a re-timing: which frames each script line owns under
// the new voice, or every reason the voice cannot be fitted.
import type { LineTiming, LineWindow } from "./retime-types";

export type Obj = Record<string, unknown>;

/** The shortest a scene may hold the picture, seconds. [judgment] */
export const MIN_HOLD_SECONDS = 1;
/** The longest a scene may hold the picture, seconds. [judgment] */
export const MAX_HOLD_SECONDS = 8;
/** Picture kept after the last word, seconds. [judgment] */
export const TAIL_SECONDS = 0.6;

export const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Every clip of every track. */
export function clipsOf(c: Obj): Obj[] {
  const tracks = Array.isArray(c.tracks) ? c.tracks : [];
  return tracks.flatMap((t) => isObj(t) && Array.isArray(t.clips)
    ? t.clips.filter(isObj) : []);
}

/** The line each anchored clip belongs to: `anchors` is a flat map of
 * clip id to script line id, taken out before the studio sees it. */
export function anchorsOf(c: Obj): Record<string, string> {
  const a = isObj(c.anchors) ? c.anchors : {};
  return Object.fromEntries(Object.entries(a)
    .filter((e): e is [string, string] => typeof e[1] === "string"));
}

const usable = (t: LineTiming | undefined): t is LineTiming => t !== undefined
  && Number.isFinite(t.start) && Number.isFinite(t.end)
  && t.start >= 0 && t.end > t.start;

type Group = { line: string; from: number; to: number };

/** Old extent of each anchored line, in script order. */
function groups(c: Obj, refusals: string[]): Group[] {
  const clips = clipsOf(c);
  const found = new Map<string, Group>();
  for (const [id, line] of Object.entries(anchorsOf(c))) {
    const clip = clips.find((k) => k.id === id);
    if (!clip || typeof clip.from !== "number"
      || typeof clip.to !== "number") {
      refusals.push(`anchors: "${id}" is not a clip of the composition`);
      continue;
    }
    const g = found.get(line);
    found.set(line, { line, from: Math.min(g?.from ?? clip.from, clip.from),
      to: Math.max(g?.to ?? clip.to, clip.to) });
  }
  return [...found.values()].sort((x, y) => x.from - y.from);
}

function timingRefusals(gs: Group[], ts: LineTiming[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const t of ts) {
    if (seen.has(t.line)) out.push(`voice line "${t.line}" is given twice`);
    seen.add(t.line);
    if (!gs.some((g) => g.line === t.line)) {
      out.push(`voice line "${t.line}" has no scene anchored to it`);
    }
  }
  for (const g of gs) {
    if (!usable(ts.find((t) => t.line === g.line))) {
      out.push(`line "${g.line}" has no usable timing: it needs a start `
        + "of 0 s or more and an end after it");
    }
  }
  return out;
}

function overlaps(gs: Group[], ts: LineTiming[]): string[] {
  const out: string[] = [];
  let prev: LineTiming | undefined;
  for (const g of gs) {
    const t = ts.find((k) => k.line === g.line);
    if (prev && t && t.start < prev.end) {
      out.push(`line "${g.line}" starts before line "${prev.line}" ends`);
    }
    prev = t;
  }
  return out;
}

/** The windows of the lines, or the reasons there are none. */
export function plan(c: Obj, ts: LineTiming[], fps: number):
{ wins: LineWindow[] } | { refusals: string[] } {
  const refusals: string[] = [];
  const gs = groups(c, refusals);
  if (gs.length === 0 && refusals.length === 0) {
    refusals.push("no scene is anchored to a script line");
  }
  refusals.push(...timingRefusals(gs, ts));
  if (refusals.length > 0) return { refusals };
  const over = overlaps(gs, ts);
  if (over.length > 0) return { refusals: over };
  const at = (l: string) => ts.find((t) => t.line === l) as LineTiming;
  const wins = gs.map((g, i): LineWindow => {
    const next = gs[i + 1];
    const t = at(g.line);
    return { line: g.line, oldStart: g.from, oldLength: g.to + 1 - g.from,
      start: i === 0 ? 0 : Math.round(t.start * fps),
      end: next ? Math.round(at(next.line).start * fps)
        : Math.round((t.end + TAIL_SECONDS) * fps) };
  });
  const hold = wins.flatMap((w) => {
    const s = (w.end - w.start) / fps;
    return s < MIN_HOLD_SECONDS || s > MAX_HOLD_SECONDS
      ? [`line "${w.line}" gives its scene ${s.toFixed(2)} s; a scene `
        + `holds ${MIN_HOLD_SECONDS} to ${MAX_HOLD_SECONDS} s`] : [];
  });
  return hold.length > 0 ? { refusals: hold } : { wins };
}
