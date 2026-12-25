// Cutting: pure edits of a timeline. Each takes a timeline and
// returns a new one; nothing is rendered. Times are seconds.
import { clipSeconds } from "./layout";
import { nearestBeat, type BeatGrid } from "./audio";
import { timelineSchema, videoTrack, type Clip, type Timeline }
  from "./timeline";

const withClips = (t: Timeline, f: (c: Clip[]) => Clip[]): Timeline => {
  const next = structuredClone(t);
  const v = videoTrack(next);
  if (v) v.items = f(v.items as Clip[]);
  return timelineSchema.parse(next);
};

const find = (t: Timeline, id: string): Clip => {
  const c = (videoTrack(t)?.items ?? []).find((x) => x.id === id);
  if (!c) throw new Error(`no clip "${id}"`);
  return c;
};

/** Source seconds a clip spans at result second `r` (constant speed). */
const srcAt = (c: Clip, r: number) => c.in + r * c.speed / 100;

/** Trims a clip to source seconds [in, out]. */
export function trim(t: Timeline, id: string, o: { in?: number;
  out?: number }): Timeline {
  return withClips(t, (cs) => cs.map((c) => (c.id === id
    ? { ...c, in: o.in ?? c.in, out: o.out ?? c.out } : c)));
}

/** Splits a clip at result second `at` (from its start) into
 * `<id>-a` and `<id>-b`; the join, if any, stays on the first. */
export function split(t: Timeline, id: string, at: number): Timeline {
  const c = find(t, id);
  if (c.ramp || c.hold !== undefined) {
    throw new Error("a clip with a ramp or a hold is not split; trim it");
  }
  if (at <= 0.05 || at >= clipSeconds(c).seconds - 0.05) {
    throw new Error(`split at ${at} s is outside clip "${id}"`);
  }
  const mid = srcAt(c, at);
  const { join, at: pos, ...rest } = c;
  const a: Clip = { ...rest, id: `${id}-a`, out: mid,
    ...(join ? { join } : {}), ...(pos !== undefined ? { at: pos } : {}) };
  const b: Clip = { ...rest, id: `${id}-b`, in: mid };
  return withClips(t, (cs) => cs.flatMap((x) => (x.id === id ? [a, b]
    : [x])));
}

/** Freezes the picture at result second `at` of a clip for `seconds`:
 * the clip runs to `at` (`<id>-a`), holds that frame (`<id>-freeze`,
 * silent), then runs on (`<id>-b`). Constant speed, no ramp or hold. */
export function freeze(t: Timeline, id: string, at: number,
  seconds: number, effect: string): Timeline {
  const c = find(t, id);
  if (c.ramp || c.hold !== undefined || c.reverse) {
    throw new Error("a clip with a ramp, a hold or reverse is not "
      + "frozen; cut it first");
  }
  if (at <= 0.05 || at >= clipSeconds(c).seconds - 0.05) {
    throw new Error(`freeze at ${at} s is outside clip "${id}"`);
  }
  const mid = srcAt(c, at);
  const { join, at: pos, ...rest } = c;
  const a: Clip = { ...rest, id: `${id}-a`, out: mid,
    ...(join ? { join } : {}), ...(pos !== undefined ? { at: pos } : {}) };
  const hold: Clip = { ...rest, id: `${id}-freeze`, in: mid,
    out: mid + 0.1, speed: 100, hold: seconds, effect,
    audio: { ...c.audio, mute: true, fadeIn: 0, fadeOut: 0 } };
  const b: Clip = { ...rest, id: `${id}-b`, in: mid };
  return withClips(t, (cs) => cs.flatMap((x) => (x.id === id
    ? [a, hold, b] : [x])));
}

/** Puts the clips in the order of `ids` (all of them, once). */
export function order(t: Timeline, ids: string[]): Timeline {
  return withClips(t, (cs) => {
    if (ids.length !== cs.length || new Set(ids).size !== ids.length) {
      throw new Error("name every clip once");
    }
    return ids.map((id) => cs.find((c) => c.id === id) ?? find(t, id));
  });
}

/** Removes a clip; the ones after close up (no `at`). */
export const remove = (t: Timeline, id: string): Timeline =>
  withClips(t, (cs) => cs.filter((c) => c.id !== id));

/** Several angles of one moment, switched at the given result times.
 * `offsets` is each angle's seconds to add to its own time to reach
 * the common moment (from the alignment); `from` is the common time
 * the cut starts at. Every cut is `{ at, angle }`, `at` in common time. */
export function multicam(t: Timeline, o: { from: number; until: number;
  offsets: Record<string, number>; cuts: { at: number; angle: string }[];
  idPrefix?: string }): Timeline {
  const cuts = [...o.cuts].sort((a, b) => a.at - b.at);
  const parts = cuts.map((c, i) => ({ ...c,
    end: cuts[i + 1]?.at ?? o.until }));
  const clips: Clip[] = parts.map((p, i) => {
    const off = o.offsets[p.angle] ?? 0;
    return { id: `${o.idPrefix ?? "cam"}-${i + 1}`, kind: "clip",
      source: p.angle, in: p.at - off, out: p.end - off, speed: 100,
      reverse: false, audio: { gainDb: 0, fadeIn: 0, fadeOut: 0,
        mute: true } } as Clip;
  });
  return withClips(t, () => clips);
}

/** Moves each cut point (result seconds, from the start) to the
 * nearest beat of the grid, within `within` seconds; returns the
 * trims to make: each clip's out is changed so the cut lands on the
 * beat, the next clip's in changes by the same amount. */
export function cutOnBeat(t: Timeline, grid: BeatGrid,
  within = 0.12): { timeline: Timeline; moved: { clip: string;
    cutAt: number; beat: number; shift: number }[] } {
  const moved: { clip: string; cutAt: number; beat: number;
    shift: number }[] = [];
  const next = structuredClone(t);
  const cs = (videoTrack(next)?.items ?? []) as Clip[];
  let at = 0;
  cs.forEach((c, i) => {
    at += clipSeconds(c).seconds - (cs[i + 1]?.join?.seconds ?? 0);
    const nb = nearestBeat(grid, at);
    const nx = cs[i + 1];
    if (!nx || Math.abs(nb.off) > within || nb.off === 0) return;
    const dOut = nb.off * c.speed / 100;
    const dIn = nb.off * nx.speed / 100;
    if (nx.in + dIn < 0 || c.out + dOut <= c.in + 0.1) return;
    c.out += dOut;
    nx.in += dIn;
    at += nb.off;
    moved.push({ clip: c.id, cutAt: Number((at - nb.off).toFixed(3)),
      beat: nb.beat, shift: Number(nb.off.toFixed(3)) });
  });
  return { timeline: timelineSchema.parse(next), moved };
}
