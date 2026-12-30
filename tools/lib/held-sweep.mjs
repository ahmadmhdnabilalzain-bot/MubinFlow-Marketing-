// One sweep of an order's folder, for every road: a step that could not go
// on has each held talk there noted through the helper (talk-unfinished),
// so no talk holds a step without its alarm. A talk file that cannot be
// read is noted too. So is every talk a dead run left open: the host's
// own pass takes it up, no command is run by hand.
import fs from 'node:fs';
import path from 'node:path';
import { FLOOR_HAND_IN, handInOf } from './hand-in-note.mjs';
import { afterTalk } from './held-join.mjs';
import { changeRows, heldDirs, orderRows } from './held-rows.mjs';
import { atRoot, holdFor, neededFiles, unreadFaults }
  from './needed-file.mjs';
import { parseJson } from './own-record.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead, talksIn } from './talk-gate.mjs';
import { leased } from './talk-lease.mjs';
import { failing } from './talk-held.mjs';
import { held, makerOwes, silent } from './talk-ruling.mjs';
import { unsettled, waits } from './talk-state.mjs';
import { noteTalk, noteUnreadable } from './talk-unfinished.mjs';

/** A talk a run left this long ago, with no run holding it, is taken up. */
export const LEFT_AFTER_MS = 10 * 60_000;

const last = (t, file) => Date.parse(t.turns.at(-1)?.at
  ?? fs.statSync(file).mtime.toISOString());

/** Open, waiting on nobody's release, and no run is working on it. */
const left = (t, file) => unsettled(t) && !t.replacedBy && !held(t)
  && !leased(t.id, file)
  && Date.now() - last(t, file) >= LEFT_AFTER_MS;

/** Every talk under `dir`, one a row's matter: of two copies the one that
 * went further. A file that cannot be read is noted on the way. */
function talksUnder(dir, at, key, papers) {
  const files = talkFiles(dir);
  liftRead(dir, files);
  const found = new Map();
  for (const { file, value, why } of files) {
    // a held list that cannot be read is its one reader's to set aside
    if (why !== undefined) {
      if (path.basename(file) !== 'held.json' && !papers.has(file)) {
        noteUnreadable(path.relative(dir, file), why, at);
      }
      continue;
    }
    // a superseded copy is history, never a talk still to be had
    if (path.basename(path.dirname(file)) === 'superseded') continue;
    for (const t of talksIn(value)) {
      const matter = key(file, t.id);
      const had = found.get(matter);
      const got = { t, file, own: ownOf(value, t) };
      if (!had || truer(got, had)) found.set(matter, got);
    }
  }
  return found;
}

/** The order as filed; nothing where its own file cannot be read, which
 * is its readers' to say. */
const readOr = (file) => {
  try { return parseJson(fs.readFileSync(file, 'utf8')); } catch {
    return undefined;
  }
};

/** The papers looked at again: their one row is renewed, and goes by
 * itself once they all read. Returns where they lie. */
function renew(orderFile, order) {
  const filed = fs.existsSync(orderFile) ? readOr(orderFile) : undefined;
  if (filed) holdFor(orderFile, order, unreadFaults(filed));
  return new Set(neededFiles(filed).map(([, f]) => atRoot(f)));
}

/** Before an outcome that needs no new talk row: every row of a file that
 * is back goes, so an ok run is not told as held. */
export function liftRows(orderFile, order) {
  renew(orderFile, order);
  dropClosed(orderFile, order);
  for (const dir of heldDirs(orderFile, order)) {
    liftRead(dir, talkFiles(dir));
  }
}

/** 1 where the talk is the file's own record (a shelf file, a list of
 * talks, the order's), 0 where it is a copy kept inside something else, as
 * an old verdict keeps one. */
const ownOf = (value, t) => ([value, value?.talks].some((v) => v === t
  || (Array.isArray(v) && v.includes(t))) ? 1 : 0);

/** A shelf file of talk `id` (talk-shelf.mjs names them so). */
const isShelfOf = (file, id) => path.basename(file)
  === `talk-${id.replace(/[^a-z0-9.-]+/gi, '_')}.json`;

/** True where copy `a` says more of the talk than copy `b`. */
const truer = (a, b) => (a.own === b.own
  ? a.t.turns.length > b.t.turns.length : a.own > b.own);

/** Takes off every row of a talk that is closed on file, or replaced by a
 * later one on its matter: what a run killed between the two left. A talk
 * not found, as in a file that cannot be read, keeps its row. */
function dropClosed(orderFile, order) {
  if (!fs.existsSync(orderFile)) return;
  const files = heldDirs(orderFile, order).flatMap((d) => talkFiles(d));
  const copies = files.flatMap((f) => (f.why === undefined ? talksIn(f.value)
    .map((t) => ({ t, own: ownOf(f.value, t) })) : []));
  const unread = files.filter((f) => f.why !== undefined)
    .map((f) => f.file)
    // a held list nobody can read is no talk's record
    .filter((f) => path.basename(f) !== 'held.json');
  // the talk itself decides; copies only where it has no record of its own
  const closed = (id) => {
    const same = copies.filter((c) => c.t.id === id);
    const own = same.filter((c) => c.own);
    // a record that cannot be read may be the talk's own, under any name:
    // where no readable one stands, no copy stands in and the row stays
    if (unread.some((f) => isShelfOf(f, id))
      || (!own.length && unread.length)) return false;
    return same.length ? (own.length ? own : same)
      .every((c) => !unsettled(c.t))
      : copies.some((c) => c.t.id.startsWith(`${id}#`));
  };
  for (const { talk, matter } of orderRows(orderFile, order)) {
    if (talk && closed(talk)) {
      changeRows(orderFile, order, matter,
        (r) => (r.talk === talk ? afterTalk(r) : r));
    }
  }
}

/** `key(file, id)` names a row's matter where talk ids repeat. Every talk
 * that is held, or left open by a run that is gone, has its row; the
 * clock asks a silent or left one again. Returns the marker of the rows:
 * `clock` on those whose talk is silent. */
export function sweepHeld(orderFile, order, { key = (_f, id) => id } = {}) {
  const at = { file: orderFile, order };
  const asleep = new Set();
  const papers = renew(orderFile, order);
  dropClosed(orderFile, order);
  for (const dir of heldDirs(orderFile, order)) {
    for (const [matter, { t, file }] of talksUnder(dir, at, key, papers)) {
      // a talk waiting for a new piece says how it is handed in
      const reason = waits(t) ? handInOf(path.dirname(file), t.id)
        ?? (t.channel === 'floor-judge' ? FLOOR_HAND_IN : undefined)
        : undefined;
      // a make that failed waits for the clock: it has its row too
      if (held(t) || makerOwes(t) !== undefined || failing(t)) {
        noteTalk(t, { ...at, reason }, matter);
        if (silent(t) || failing(t)) asleep.add(matter);
      } else if (left(t, file)) {
        noteTalk(t, { ...at, reason, keep: { clock: true, open: true } },
          matter);
      }
    }
  }
  return (rows) => rows.map((r) => (asleep.has(r.matter)
    ? { ...r, clock: true } : r));
}
