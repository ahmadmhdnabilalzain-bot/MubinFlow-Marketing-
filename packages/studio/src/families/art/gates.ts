// Refusals: the faults of a film that looks machine-made, measured on
// the very display list it is drawn from. A film that trips one is not
// rendered.
import { boxOf, screenSize, type Item } from './items';
import { BEAT, HEIGHT, SAFE, TEXT_FLOOR, WIDTH } from './types';

export type Frames = (f: number) => Item[];

/** Seconds a picture may hold, in frames at 30 a second. */
export const STILL_FRAMES = 36;
export const DEAD_SHARE = 1 / 3;
/** The least spread of type sizes where two or more lines are read. */
export const SIZE_SPREAD = 1.25;

const seen = (it: Item): boolean => it.role !== 'ground' && it.opacity > 0.2;
const onScreen = (it: Item): boolean => {
  const b = boxOf(it);
  return b.x1 > 0 && b.x0 < WIDTH && b.y1 > 0 && b.y0 < HEIGHT;
};
const shown = (items: Item[]): Item[] =>
  items.filter((it) => seen(it) && onScreen(it) && it.id !== 'flash');

/** What moved between two frames, in pixels and opacity. */
export function changed(a: Item[], b: Item[]): boolean {
  const map = new Map(shown(a).map((it) => [it.id, it]));
  const next = shown(b);
  if (next.length !== map.size) return true;
  return next.some((it) => {
    const was = map.get(it.id);
    if (!was || was.text !== it.text) return true;
    const p = boxOf(was);
    const q = boxOf(it);
    return Math.abs(p.x0 - q.x0) + Math.abs(p.y0 - q.y0)
      + Math.abs(p.x1 - q.x1) + Math.abs(p.y1 - q.y1) > 6
      || Math.abs(was.opacity - it.opacity) > 0.08;
  });
}

/** The screen may not stand still for more than 1.2 seconds. */
export function stillFaults(at: Frames, frames: number): string[] {
  let from = 0;
  let held = at(0);
  for (let f = 3; f < frames; f += 3) {
    const now = at(f);
    if (changed(held, now)) { from = f; held = now; continue; }
    if (f - from > STILL_FRAMES) {
      return [`the screen stands still from frame ${from} to ${f}`];
    }
  }
  return [];
}

/** Every beat changes something a viewer can see. */
export function beatFaults(at: Frames, frames: number): string[] {
  const out: string[] = [];
  for (let f = 0; f + BEAT <= frames; f += BEAT) {
    if (!changed(at(f), at(f + BEAT - 1)) && !changed(at(f), at(f + 7))) {
      out.push(`nothing changes in the beat at frame ${f}`);
    }
  }
  return out;
}

/** The tallest horizontal band with nothing in it, as a share. */
export function deadShare(items: Item[]): number {
  const rows = new Uint8Array(HEIGHT);
  for (const it of shown(items)) {
    const b = boxOf(it);
    rows.fill(1, Math.max(0, Math.floor(b.y0)),
      Math.min(HEIGHT, Math.ceil(b.y1)));
  }
  let worst = 0;
  let run = 0;
  for (const r of rows) {
    run = r ? 0 : run + 1;
    worst = Math.max(worst, run);
  }
  return worst / HEIGHT;
}

export function deadFaults(at: Frames, frames: number): string[] {
  for (let f = 0; f < frames; f += 5) {
    const share = deadShare(at(f));
    // a transition may clear the frame for a moment, never for longer
    if (share > DEAD_SHARE && deadShare(at(Math.min(frames - 1, f + 20)))
      > DEAD_SHARE) {
      return [`frame ${f}: ${Math.round(share * 100)} per cent of the `
        + 'height is empty; a third at most'];
    }
  }
  return [];
}

const read = (items: Item[]): Item[] => shown(items).filter((it) =>
  it.tag === 'text' && it.opacity > 0.9);

/** Still arriving or leaving: judged once it has settled. */
const settled = (at: Frames, f: number, it: Item): boolean => {
  const next = at(f + 3).find((x) => x.id === it.id);
  return !!next && Math.abs(screenSize(next) - screenSize(it)) < 1.5
    && !changed([it], [next]);
};

export function typeFaults(at: Frames, frames: number): string[] {
  const out = new Map<string, string>();
  for (let f = 0; f < frames; f += 3) {
    for (const it of read(at(f)).filter((x) => settled(at, f, x))) {
      const size = screenSize(it);
      if (size < TEXT_FLOOR - 0.5) out.set(`small-${it.id}`, `frame ${f}: `
        + `"${it.text}" is ${Math.round(size)} px; ${TEXT_FLOOR} at least`);
    }
  }
  return [...out.values()];
}

/** Settled headline and product words stay inside the safe area. */
export function safeFaults(at: Frames, frames: number): string[] {
  const out = new Map<string, string>();
  for (let f = 0; f < frames; f += 3) {
    for (const it of read(at(f)).filter((x) => x.role === 'type')) {
      const b = boxOf(it);
      if (!settled(at, f, it)) continue;
      if (b.x0 < SAFE.left - 8 || b.x1 > SAFE.right + 8 || b.y0 < SAFE.top
        - 40 || b.y1 > SAFE.bottom + 30) {
        out.set(it.id, `frame ${f}: "${it.text}" leaves the safe area`);
      }
    }
  }
  return [...out.values()];
}

/** Type of one size says nothing is more important than anything. */
export function sizeFaults(at: Frames, frames: number): string[] {
  let many = 0;
  let flat = 0;
  for (let f = 0; f < frames; f += 5) {
    const sizes = read(at(f)).map(screenSize);
    if (sizes.length < 2) continue;
    many += 1;
    if (Math.max(...sizes) / Math.min(...sizes) < SIZE_SPREAD) flat += 1;
  }
  return many && flat / many > 0.2
    ? ['the words are all one size for much of the film'] : [];
}

/** Four or more lines of one size stacked in a column is a list. */
export function listFaults(at: Frames, frames: number): string[] {
  for (let f = 0; f < frames; f += 5) {
    const lines = read(at(f)).map((it) => ({ b: boxOf(it),
      s: screenSize(it) }));
    const stacked = lines.filter((l) => lines.filter((o) =>
      Math.abs(o.s - l.s) < 6 && Math.abs(o.b.x0 - l.b.x0) < 30).length >= 4);
    if (stacked.length) return [`frame ${f}: a list is the main act`];
  }
  return [];
}

export const GATES = [stillFaults, beatFaults, deadFaults, typeFaults,
  safeFaults, sizeFaults, listFaults];

export const gateFaults = (at: Frames, frames: number): string[] =>
  GATES.flatMap((g) => g(at, frames));
