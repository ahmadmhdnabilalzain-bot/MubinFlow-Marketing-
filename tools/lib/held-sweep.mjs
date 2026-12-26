// One sweep of an order's folder, for every road: a step that could not go
// on has each held talk there noted through the helper (talk-unfinished),
// so no talk holds a step without its alarm. A talk file that cannot be
// read is noted too.
import path from 'node:path';
import { heldDirs } from './held-rows.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead, talksIn } from './talk-gate.mjs';
import { held, silent } from './talk-ruling.mjs';
import { noteTalk, noteUnreadable } from './talk-unfinished.mjs';

/** `key(file, id)` names a row's matter where talk ids repeat. Returns
 * the marker of its rows: `clock` on those whose talk is silent. */
export function sweepHeld(orderFile, order, { key = (_f, id) => id } = {}) {
  const at = { file: orderFile, order };
  const asleep = new Set();
  for (const dir of heldDirs(orderFile, order)) {
    const files = talkFiles(dir);
    liftRead(dir, files);
    for (const { file, value, why } of files) {
      // a held list that cannot be read is its one reader's to set aside
      if (why !== undefined) {
        if (path.basename(file) !== 'held.json') {
          noteUnreadable(path.relative(dir, file), why, at);
        }
        continue;
      }
      for (const t of talksIn(value).filter(held)) {
        noteTalk(t, at, key(file, t.id));
        if (silent(t)) asleep.add(key(file, t.id));
      }
    }
  }
  return (rows) => rows.map((r) => (asleep.has(r.matter)
    ? { ...r, clock: true } : r));
}
