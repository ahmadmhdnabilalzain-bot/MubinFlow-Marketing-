// The mix plan as numbers a finishing engine can follow: for each
// sound (a track item, or the sound of a picture clip heard at its
// own speed) where it starts, which part of the file plays, and a
// gain key list in seconds: level, fades and ducking in one list.
import { layout } from "./layout";
import type { SourceInfo } from "./probe";
import type { Timeline } from "./timeline";

export type SoundPlan = { id: string; source: string; start: number;
  inSec: number; seconds: number; keys: [number, number][] };

const lin = (db: number) => 10 ** (db / 20);
type Win = { from: number; to: number };

/** When each thing that can duck another is heard, in film seconds. */
function windows(t: Timeline, infos: Map<string, SourceInfo>):
Map<string, Win> {
  const w = new Map<string, Win>();
  const fps = t.canvas.fps;
  for (const p of layout(t)) {
    w.set(p.clip.id, { from: p.start / fps,
      to: (p.start + p.frames) / fps });
  }
  for (const tr of t.tracks) {
    if (tr.kind !== "audio") continue;
    for (const it of tr.items) {
      const len = (it.out ?? infos.get(it.source)?.seconds ?? 0) - it.in;
      w.set(it.id, { from: it.at, to: it.at + len });
    }
  }
  return w;
}

type Duck = { from: number; to: number; db: number; a: number; r: number };

/** The gain at `s` (item seconds) from level, fades and ducking. */
function gainAt(s: number, len: number, o: { db: number; fi: number;
  fo: number; ducks: Duck[] }): number {
  let g = lin(o.db);
  if (o.fi > 0 && s < o.fi) g *= s / o.fi;
  if (o.fo > 0 && s > len - o.fo) g *= Math.max(0, (len - s) / o.fo);
  for (const d of o.ducks) {
    const down = Math.min(1, Math.max(0, (s - d.from) / Math.max(d.a, 1e-3)),
      Math.max(0, (d.to + d.r - s) / Math.max(d.r, 1e-3)));
    g *= 1 - down * (1 - lin(d.db));
  }
  return g;
}

function keysFor(len: number, o: { db: number; fi: number; fo: number;
  ducks: Duck[] }): [number, number][] {
  const pts = new Set<number>([0, len, o.fi, len - o.fo]);
  for (const d of o.ducks) {
    [d.from, d.from + d.a, d.to, d.to + d.r].forEach((x) => pts.add(x));
  }
  return [...pts].filter((x) => x >= 0 && x <= len)
    .sort((a, b) => a - b).map((s) => [Number(s.toFixed(4)),
      Number(gainAt(s, len, o).toFixed(5))]);
}

/** The plan: track items, and the sound of clips at speed 100. */
export function soundPlan(t: Timeline, infos: Map<string, SourceInfo>):
SoundPlan[] {
  const fps = t.canvas.fps;
  const wins = windows(t, infos);
  const out: SoundPlan[] = [];
  const ducked = (at: number, by: string | undefined, d: {
    db: number; attack: number; release: number } | undefined) => {
    const w = by ? wins.get(by) : undefined;
    return w && d ? [{ from: w.from - at, to: w.to - at, db: d.db,
      a: d.attack, r: d.release }] : [];
  };
  for (const p of layout(t)) {
    const c = p.clip;
    const plain = c.speed === 100 && !c.ramp && !c.reverse
      && c.hold === undefined;
    if (!plain || c.audio.mute || !infos.get(c.source)?.audio) continue;
    const len = Math.round(p.frames) / fps;
    out.push({ id: `snd-${c.id}`, source: c.source, start: p.start / fps,
      inSec: c.in, seconds: len, keys: keysFor(len, { db: c.audio.gainDb,
        fi: c.audio.fadeIn, fo: c.audio.fadeOut, ducks: [] }) });
  }
  for (const tr of t.tracks) {
    if (tr.kind !== "audio") continue;
    for (const it of tr.items) {
      const inf = infos.get(it.source);
      if (!inf?.audio) continue;
      const len = (it.out ?? inf.seconds) - it.in;
      out.push({ id: it.id, source: it.source, start: it.at,
        inSec: it.in, seconds: len, keys: keysFor(len, { db: it.gainDb,
          fi: it.fadeIn, fo: it.fadeOut,
          ducks: ducked(it.at, it.duck?.by, it.duck) }) });
    }
  }
  return out;
}
