// The one way an order file is read and written back (LEDGER 4ut: nothing
// filed is lost). A writer holds the file's lock, and where the file moved
// since it was read, its own changes are laid on what is there now: rows it
// never saw stay. One run works an order, so elsewhere the writer's own
// change stands; two changes to one talk are refused aloud.
import fs from 'node:fs';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';

/** What a value was read from: `disk` the file's text then, `was` the
 * value then. A key a spread copy carries with it and JSON leaves out. */
const BASE = Symbol('the file as read');

const textOf = (file) => {
  try { return fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return undefined;
    throw e;
  }
};

/** A file that is no JSON holds nothing to keep. */
const parsed = (text) => {
  try { return JSON.parse(text) ?? {}; } catch { return {}; }
};

/** `value` was read from a file holding `disk`; `was` is the value's own
 * text where the file holds more than it. */
export const readFrom = (value, disk, was = disk) => {
  value[BASE] = { disk, was };
  return value;
};

export function readOrderText(file) {
  const text = fs.readFileSync(file, 'utf8');
  return readFrom(JSON.parse(text), text);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plain = (v) => v !== null && typeof v === 'object'
  && !Array.isArray(v);
/** What makes a list's entry the same entry in two readings of it. */
const idOf = (x) => x?.id ?? (x?.kind === 'held' ? `held ${x.matter}`
  : JSON.stringify(x));

const moved = (at, talk, lost) => Object.assign(new Error(`${at} was `
  + 'changed by two writers at once: nothing is written'),
{ moved: true, talk, lost });
/** What the refused writer had added to a talk. */
const added = (x, was) => x.turns.slice(was?.turns?.length ?? 0)
  .map((t) => t.text).join(' / ');

function mergeList(base, mine, theirs, at) {
  const was = new Map(base.map((x) => [idOf(x), x]));
  const kept = new Set(mine.map(idOf));
  const out = new Map(theirs.map((x) => [idOf(x), x]));
  for (const id of was.keys()) if (!kept.has(id)) out.delete(id);
  for (const x of mine) {
    const id = idOf(x);
    if (same(x, was.get(id))) continue;
    const other = out.get(id);
    if (x?.turns && other && !same(other, was.get(id)) && !same(other, x)) {
      throw moved(`${at} ${id}`, x.id, added(x, was.get(id)));
    }
    out.set(id, x);
  }
  return [...out.values()];
}

/** `mine` and `theirs`, both changed from `base`, as one. */
function merged(base, mine, theirs, at) {
  if (same(mine, base)) return theirs;
  if (same(theirs, base) || same(theirs, mine)) return mine;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    return mergeList(base ?? [], mine, theirs, at);
  }
  if (!plain(mine) || !plain(theirs)) return mine;
  const keys = new Set([...Object.keys(theirs), ...Object.keys(mine)]);
  return Object.fromEntries([...keys].flatMap((k) => {
    const v = merged(base?.[k], mine[k], theirs[k], `${at} ${k}`);
    return v === undefined ? [] : [[k, v]];
  }));
}

/** Makes `value` hold what `next` holds, every object a caller may still
 * hold staying itself. */
function become(value, next) {
  if (Array.isArray(value)) {
    const old = new Map(value.map((x) => [idOf(x), x]));
    value.splice(0, value.length,
      ...next.map((x) => taken(old.get(idOf(x)), x)));
    return;
  }
  for (const k of Object.keys(value)) if (!(k in next)) delete value[k];
  for (const k of Object.keys(next)) value[k] = taken(value[k], next[k]);
}

function taken(old, next) {
  const alike = (plain(old) && plain(next))
    || (Array.isArray(old) && Array.isArray(next));
  if (!alike) return next;
  become(old, next);
  return old;
}

/** A value nobody read from the file (built afresh) drops no row on it. */
function withRows(value, theirs) {
  const rows = theirs.approvals ?? [];
  const mine = value.approvals ?? [];
  const had = new Set(mine.map(idOf));
  const left = rows.filter((r) => !had.has(idOf(r)));
  if (left.length) value.approvals = [...left, ...mine];
}

/** Writes `value` to `file` under its lock. `made(value)` is what goes to
 * disk where the caller adds to it on the way out. */
export function keepOrder(file, value, { made = (v) => v, spaces = 2,
  end = '\n' } = {}) {
  withFile(file, () => {
    const from = value[BASE];
    const now = textOf(file);
    if (!from && now !== undefined) withRows(value, parsed(now));
    else if (from && now !== undefined && now !== from.disk) {
      become(value, merged(JSON.parse(from.was), value, parsed(now), file));
    }
    const text = `${JSON.stringify(made(value), null, spaces)}${end}`;
    writeAtomic(file, text);
    // what the next write is measured from
    readFrom(value, text, JSON.stringify(value));
  });
}
