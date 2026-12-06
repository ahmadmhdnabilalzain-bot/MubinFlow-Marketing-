// M8: lays events on a timeline: sequence, parallel, hold, label and
// overlap as a share of the previous event. Solves the total length and
// gives every text event its reading time. Output is plain data.
//
// Reading time: the formula of skills/video-editing/rhythm-by-format.md
// (see "Put each on-screen text on screen for at least the reading
// time"), with the 1 s minimum of motion-and-titles.md, and the longer
// of two languages plus 0.5 s in a bilingual cut (same file, "In a
// bilingual cut"). The rules are in those files; only numbers are here.

export interface TextSpec {
  readonly en?: number;
  readonly ar?: number;
}

export interface EventItem {
  readonly kind: 'event';
  readonly id: string;
  /** Frames the event lasts (text events are lengthened to fit). */
  readonly length: number;
  /** Text events: frames until the text is at rest. Default 0. */
  readonly motion?: number;
  readonly text?: TextSpec;
  /** 0..100: share of the previous event's length to start inside. */
  readonly overlap?: number;
  /** Start this many frames after the previous event STARTS. */
  readonly offset?: number;
  /** Start at a label, plus frames. */
  readonly at?: { readonly label: string; readonly plus?: number };
}

export type Item =
  | EventItem
  | { readonly kind: 'hold'; readonly id: string; readonly length: number }
  | { readonly kind: 'label'; readonly name: string }
  | { readonly kind: 'parallel'; readonly children: readonly Item[] }
  | { readonly kind: 'sequence'; readonly children: readonly Item[] };

export interface Placed {
  readonly id: string;
  readonly kind: 'event' | 'hold';
  readonly from: number;
  readonly to: number;
  /** Text events: the frame the text is at rest. */
  readonly rest?: number;
  /** Text events: frames of reading time owed after rest. */
  readonly reading?: number;
  /** True when the event was made longer to meet its reading time. */
  readonly extended?: boolean;
}

export interface Solved {
  readonly events: Placed[];
  readonly labels: Record<string, number>;
  readonly total: number;
  readonly problems: string[];
}

export interface Options {
  readonly fps?: number;
  /** Length of the piece in frames; events past it are reported. */
  readonly piece?: number;
}

/** Seconds of reading time owed to a text (minimum 1 s). */
export function readingSeconds(t: TextSpec): number {
  const en = t.en === undefined ? 0 : 0.3 + 0.25 * t.en;
  const ar = t.ar === undefined ? 0 : 0.3 + 0.3 * t.ar;
  const both = t.en !== undefined && t.ar !== undefined;
  return Math.max(1, Math.max(en, ar) + (both ? 0.5 : 0));
}

/** Frames of reading time, rounded up so it is never short. */
export const readingFrames = (t: TextSpec, fps = 30): number =>
  Math.ceil(readingSeconds(t) * fps - 1e-9);

interface Ctx {
  fps: number;
  events: Placed[];
  labels: Record<string, number>;
  problems: string[];
  ids: Set<string>;
}

interface Prev { from: number; length: number; isEvent: boolean }

function whole(n: number, what: string): void {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`timeline: ${what} must be a whole number >= 0`);
  }
}

function startOf(
  e: EventItem, cursor: number, prev: Prev | null, c: Ctx,
): number {
  if (e.at) {
    const base = c.labels[e.at.label];
    if (base === undefined) throw new RangeError(`unknown label ${e.at.label}`);
    return base + (e.at.plus ?? 0);
  }
  if (e.offset !== undefined) {
    if (!prev) throw new RangeError(`${e.id}: offset has no previous event`);
    return prev.from + e.offset;
  }
  const share = e.overlap ?? 0;
  if (share === 0) return cursor;
  if (share < 0 || share > 100) throw new RangeError('overlap is 0 to 100');
  if (!prev || !prev.isEvent) {
    throw new RangeError(`${e.id}: overlap needs a previous event`);
  }
  return cursor - Math.round((share / 100) * prev.length);
}

function placeEvent(e: EventItem, from: number, c: Ctx): Placed {
  whole(e.length, `${e.id} length`);
  if (!e.text) return { id: e.id, kind: 'event', from, to: from + e.length };
  const motion = e.motion ?? 0;
  whole(motion, `${e.id} motion`);
  const reading = readingFrames(e.text, c.fps);
  const need = motion + reading;
  const length = Math.max(e.length, need);
  return {
    id: e.id, kind: 'event', from, to: from + length,
    rest: from + motion, reading, extended: length > e.length,
  };
}

function seq(items: readonly Item[], start: number, c: Ctx): number {
  let cursor = start;
  let prev: Prev | null = null;
  for (const it of items) {
    if (it.kind === 'label') {
      c.labels[it.name] = cursor;
    } else if (it.kind === 'parallel') {
      cursor = Math.max(cursor, ...it.children.map((k) => seq([k], cursor, c)));
      prev = null;
    } else if (it.kind === 'sequence') {
      cursor = seq(it.children, cursor, c);
      prev = null;
    } else {
      if (c.ids.has(it.id)) throw new RangeError(`duplicate id ${it.id}`);
      c.ids.add(it.id);
      const p: Placed = it.kind === 'hold'
        ? place(it, cursor) : placeEvent(it, startOf(it, cursor, prev, c), c);
      c.events.push(p);
      prev = {
        from: p.from, length: p.to - p.from, isEvent: it.kind === 'event',
      };
      cursor = Math.max(cursor, p.to);
    }
  }
  return cursor;
}

function place(h: { id: string; length: number }, from: number): Placed {
  whole(h.length, `${h.id} length`);
  return { id: h.id, kind: 'hold', from, to: from + h.length };
}

/** Lays the items out from frame 0 and solves the total length. */
export function solveTimeline(items: readonly Item[], o: Options = {}): Solved {
  const c: Ctx = {
    fps: o.fps ?? 30, events: [], labels: {}, problems: [], ids: new Set(),
  };
  const end = seq(items, 0, c);
  const total = Math.max(end, ...c.events.map((e) => e.to), 0);
  if (o.piece !== undefined) {
    for (const e of c.events) {
      if (e.to > o.piece) {
        c.problems.push(
          `${e.id} ends at ${e.to}, after the piece (${o.piece})`);
      }
    }
  }
  return { events: c.events, labels: c.labels, total, problems: c.problems };
}
