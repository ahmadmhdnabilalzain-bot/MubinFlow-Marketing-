// The askings of one producer's sentence, on record in `file` (one file a
// task). A silence uses up no asking. Three askings with no answer in
// shape hold on one row, whose release asks three times anew.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { keptBytes } from './needed-file.mjs';
import { isSilence } from './seat-silence.mjs';

export const ASKINGS = 3;

const stands = (order, matter) => (order.approvals ?? [])
  .some((r) => r.matter === matter);

/** `q`: { file, order, matter }; `ask()` gives the answer, or undefined.
 * Returns { answer }, { silent: why }, or { spent } whose call, made once
 * the row is filed, notes that its release starts the askings anew. */
export async function askedFor({ file, order, matter }, ask) {
  // an unreadable record is thrown, never taken for none
  const had = keptBytes(file, 'record of the askings');
  const kept = had ? JSON.parse(had.toString('utf8')) : { asked: 0 };
  const save = () => writeAtomic(file, `${JSON.stringify(kept, null, 2)}\n`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // the row is gone while the file still says it was filed: released
  if (kept.held && !stands(order, matter)) {
    kept.asked = 0;
    delete kept.held;
    save();
  }
  while (!kept.answer && kept.asked < ASKINGS) {
    kept.asked += 1;
    save();
    try {
      kept.answer = await ask();
    } catch (e) {
      // nothing was answered or asked: the asking is not used up
      if (isSilence(e) || e.held || e.account) {
        kept.asked -= 1;
        save();
      }
      if (isSilence(e)) return { silent: e.message };
      // the last one failed outright: held now, not at a later run
      if (e.held || e.account || kept.asked < ASKINGS) throw e;
    }
    save();
  }
  if (kept.answer) return { answer: kept.answer };
  return { spent: () => {
    kept.held = true;
    save();
  } };
}
