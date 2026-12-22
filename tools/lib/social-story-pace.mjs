// The pace of a story film, from its word counts alone: when each line
// lands, how long each beat holds, and whether everything can be read.
import { words } from './social-story.mjs';

export const FPS = 30;
/** Words a second a muted viewer reads comfortably. */
export const READING = 3.5;
export const EXIT = 9;
const LEAST = 66;
const SHORTEST = 12 * FPS;
const LONGEST = 27 * FPS;
export const readFrames = (n) => Math.ceil((n / READING) * FPS);

/** The words of each thing that lands after the headline, in order. */
export function landing(show) {
  const s = show ?? {};
  const rows = {
    chat: () => (s.messages ?? []).map((m) => words(m.text)),
    alerts: () => (s.cards ?? []).map((c) => words(c.from) + words(c.text)),
    record: () => (s.rows ?? []).map((r) => words(r.label) + words(r.value)),
    pile: () => (s.items ?? []).map(() => 1),
    clock: () => (s.day ? [words(s.day) + 1] : []),
    // apart, the names are taken in; joined, the one name and its rows
    systems: () => (s.one ? [words(s.one.name), ...(s.one.rows ?? [])
      .map((r) => words(r.label) + words(r.value))]
      : (s.systems ?? []).map((x) => words(x.name) + words(x.note))),
    app: () => (s.items ?? []).map(words),
    end: () => [s.line, s.action].filter(Boolean).map(words),
  };
  return rows[s.kind]?.() ?? [];
}

const gapOf = (kind, n) => (['pile', 'systems'].includes(kind) ? 7
  : Math.max(16, Math.ceil(n * 7.5)));

/** One beat: { frames, at (each item's frame), reads } where a read is
 * { words, from } for everything that must be taken in. */
export function beatPace(b) {
  const head = words(b.words);
  const kind = b.show?.kind;
  // one system is seen to be made before its rows are read
  const first = 8 + Math.min(head, 5) * 3 + (b.show?.one ? 30 : 0);
  const at = [];
  let t = first;
  for (const n of landing(b.show)) {
    at.push(t);
    t += gapOf(kind, n);
  }
  const reads = [{ words: head, from: 3 }, ...landing(b.show).map((n, i) =>
    ({ words: kind === 'pile' ? 1 : n, from: at[i] }))];
  const all = reads.reduce((n, r) => n + r.words, 0);
  const frames = Math.max(LEAST, readFrames(all) + 10, ...reads.map((r) =>
    r.from + readFrames(r.words) + 8 + EXIT));
  return { frames: frames + (kind === 'end' ? 24 : 0), at, reads };
}

/** Why a paced beat cannot be read; [] when everything can. */
export function readFaults(beats, pace) {
  return pace.beats.flatMap((p, i) => {
    const short = p.reads.filter((r) => p.frames - r.from - EXIT
      < readFrames(r.words));
    const all = p.reads.reduce((n, r) => n + r.words, 0);
    return short.length || p.frames < readFrames(all)
      ? [`beat ${i + 1} ("${beats[i].words}"): its words cannot be read in `
        + `${(p.frames / FPS).toFixed(1)} seconds`] : [];
  });
}

/** The whole film: { frames, beats: [{ from, frames, at, reads }] }. A
 * story shorter than 12 seconds is held longer, evenly; one too long is
 * refused, for the writer to cut words. */
export function paceOf(beats) {
  const raw = beats.map(beatPace);
  const sum = raw.reduce((n, p) => n + p.frames, 0);
  const stretch = Math.max(1, SHORTEST / sum);
  let from = 0;
  const out = raw.map((p) => {
    const frames = Math.ceil(p.frames * stretch);
    const row = { ...p, frames, from };
    from += frames;
    return row;
  });
  const faults = from > LONGEST ? [`the film runs ${Math.round(from / FPS)} `
    + 'seconds: cut words or a line so it runs 25 seconds at most'] : [];
  const pace = { frames: from, beats: out, faults };
  return { ...pace, faults: [...faults, ...readFaults(beats, pace)] };
}
