// The one way the talks kept on an order are written (LEDGER 4ut): the
// writer lays only its own changes, talk by talk. Where another changed the
// same talk meanwhile it reads again and tries again; after three tries the
// matter is held in one row that keeps the refused writer's words.
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { fileHeld } from './held-file.mjs';

const TRIES = 3;

/** `{ talks, save }`: the talks as filed now, under `field`. */
export function talksOn(file, field = 'talks') {
  // homed as any read of an order is: a held talk knows its job's file
  const order = readOrderFile(file);
  order[field] ??= [];
  return { talks: order[field], save: () => writeOrderFile(file, order) };
}

/** Runs `run`, which reads its talks itself, again while another writer
 * moves one of them; then holds the matter and says so as any held talk. */
export async function retried({ file, job }, run) {
  for (let n = 1; ; n += 1) {
    try { return await run(); } catch (e) {
      if (!e.moved || !e.talk) throw e;
      if (n < TRIES) continue;
      const why = `Talk ${e.talk} is held: another writer changed it each `
        + `of ${TRIES} times. Not laid on it: ${e.lost || 'no words'}`;
      fileHeld(file, { order: job, matter: e.talk,
        seat: 'account-manager', why });
      throw Object.assign(new Error(why), { name: 'TalkHeld' });
    }
  }
}
