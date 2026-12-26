// One sweep of an order's folder, for every road: a step that could not go
// on has each held talk there noted through the helper (talk-unfinished),
// so no talk holds a step without its alarm. A talk file that cannot be
// read is noted too.
import fs from 'node:fs';
import path from 'node:path';
import { heldDirs } from './held-rows.mjs';
import { holdFor, neededFiles, unreadFaults }
  from './needed-file.mjs';
import { parseJson } from './own-record.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead, talksIn } from './talk-gate.mjs';
import { held, silent } from './talk-ruling.mjs';
import { noteTalk, noteUnreadable } from './talk-unfinished.mjs';
import { homedOrder, paperAt } from './paper.mjs';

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
  if (filed) {
    holdFor(orderFile, order, unreadFaults(homedOrder(filed, orderFile)));
  }
  return new Set(neededFiles(filed).map(([, f]) => paperAt(f,
    path.dirname(path.resolve(orderFile))).path));
}

/** Before an outcome that needs no new talk row: every row of a file that
 * is back goes, so an ok run is not told as held. */
export function liftRows(orderFile, order) {
  renew(orderFile, order);
  for (const dir of heldDirs(orderFile, order)) {
    liftRead(dir, talkFiles(dir));
  }
}

/** `key(file, id)` names a row's matter where talk ids repeat. Returns
 * the marker of its rows: `clock` on those whose talk is silent. */
export function sweepHeld(orderFile, order, { key = (_f, id) => id } = {}) {
  const at = { file: orderFile, order };
  const asleep = new Set();
  const papers = renew(orderFile, order);
  for (const dir of heldDirs(orderFile, order)) {
    const files = talkFiles(dir);
    liftRead(dir, files);
    for (const { file, value, why } of files) {
      // a held list that cannot be read is its one reader's to set aside
      if (why !== undefined) {
        if (path.basename(file) !== 'held.json' && !papers.has(file)) {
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
