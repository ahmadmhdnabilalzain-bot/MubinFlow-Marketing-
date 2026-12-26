// One sweep of an order's folder, for every road: a step that could not go
// on has each held talk there noted through the helper (talk-unfinished),
// so no talk holds a step without its alarm. A talk file that cannot be
// read is noted too. So is every talk a dead run left open: the host's
// own pass takes it up, no command is run by hand.
import fs from 'node:fs';
import path from 'node:path';
import { heldDirs } from './held-rows.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead, talksIn } from './talk-gate.mjs';
import { leased } from './talk-lease.mjs';
import { held, silent } from './talk-ruling.mjs';
import { unsettled } from './talk-state.mjs';
import { noteTalk, noteUnreadable } from './talk-unfinished.mjs';

/** A talk a run left this long ago, with no run holding it, is taken up. */
export const LEFT_AFTER_MS = 10 * 60_000;

const last = (t, file) => Date.parse(t.turns.at(-1)?.at
  ?? fs.statSync(file).mtime.toISOString());

/** Open, waiting on nobody's release, and no run is working on it. */
const left = (t, file) => unsettled(t) && !held(t) && !leased(t.id)
  && Date.now() - last(t, file) >= LEFT_AFTER_MS;

/** Every talk under `dir`, one a row's matter: of two copies the one that
 * went further. A file that cannot be read is noted on the way. */
function talksUnder(dir, at, key) {
  const files = talkFiles(dir);
  liftRead(dir, files);
  const found = new Map();
  for (const { file, value, why } of files) {
    // a held list that cannot be read is its one reader's to set aside
    if (why !== undefined) {
      if (path.basename(file) !== 'held.json') {
        noteUnreadable(path.relative(dir, file), why, at);
      }
      continue;
    }
    // a superseded copy is history, never a talk still to be had
    if (path.basename(path.dirname(file)) === 'superseded') continue;
    for (const t of talksIn(value)) {
      const matter = key(file, t.id);
      const had = found.get(matter);
      if (!had || t.turns.length > had.t.turns.length) {
        found.set(matter, { t, file });
      }
    }
  }
  return found;
}

/** `key(file, id)` names a row's matter where talk ids repeat. Every talk
 * that is held, or left open by a run that is gone, has its row; the
 * clock asks a silent or left one again. Returns the marker of the rows:
 * `clock` on those whose talk is silent. */
export function sweepHeld(orderFile, order, { key = (_f, id) => id } = {}) {
  const at = { file: orderFile, order };
  const asleep = new Set();
  for (const dir of heldDirs(orderFile, order)) {
    for (const [matter, { t, file }] of talksUnder(dir, at, key)) {
      if (held(t)) {
        noteTalk(t, at, matter);
        if (silent(t)) asleep.add(matter);
      } else if (left(t, file)) {
        noteTalk(t, { ...at, keep: { clock: true, open: true } }, matter);
      }
    }
  }
  return (rows) => rows.map((r) => (asleep.has(r.matter)
    ? { ...r, clock: true } : r));
}
