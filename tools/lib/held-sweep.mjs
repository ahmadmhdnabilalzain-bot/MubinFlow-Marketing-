// One sweep of an order's folder, for every road: a step that could not go
// on has each held talk there noted through the helper (talk-unfinished),
// so no talk holds a step without its alarm. A talk file that cannot be
// read is noted too.
import fs from 'node:fs';
import path from 'node:path';
import { heldDirs } from './held-rows.mjs';
import { talksIn } from './talk-gate.mjs';
import { failing } from './talk-held.mjs';
import { held, makerOwes, silent } from './talk-ruling.mjs';
import { noteTalk, noteUnreadable } from './talk-unfinished.mjs';

const named = (file) => path.basename(path.dirname(file)) === 'talks'
  || /^talk-|talks([.-][^/]*)?\.json$/.test(path.basename(file));

/** `key(file, id)` names a row's matter where talk ids repeat. Returns
 * the marker of its rows: `clock` on those whose talk is silent. */
export function sweepHeld(orderFile, order, { key = (_f, id) => id } = {}) {
  const at = { file: orderFile, order };
  const asleep = new Set();
  for (const dir of heldDirs(orderFile, order)) {
    for (const name of fs.readdirSync(dir, { recursive: true })) {
      const file = path.join(dir, String(name));
      if (!file.endsWith('.json') || !fs.statSync(file).isFile()) continue;
      const text = fs.readFileSync(file, 'utf8');
      if (!named(file) && !text.includes('"turns"')) continue;
      let value;
      try {
        value = JSON.parse(text);
      } catch (e) {
        noteUnreadable(String(name), e.message, at);
        continue;
      }
      const stuck = (t) => held(t) || makerOwes(t) !== undefined
        || failing(t);
      for (const t of talksIn(value).filter(stuck)) {
        noteTalk(t, at, key(file, t.id));
        if (silent(t) || failing(t)) asleep.add(key(file, t.id));
      }
    }
  }
  return (rows) => rows.map((r) => (asleep.has(r.matter)
    ? { ...r, clock: true } : r));
}
