// A paid call whose answer never came (LEDGER 4lc): it is not bought
// again. With the provider's job id the job is looked up; with none, or
// after LOOKS_MAX look-ups, it is filed for a person in paid-pending.json
// beside the order. A person removes the entry to allow a new purchase.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

export const LOOKS_MAX = 3;
const slots = new AsyncLocalStorage();

/** True for the error of a paid call that is not settled. */
export const openCall = (why) => /filed for a person|paid call is still open/
  .test(String(why?.message ?? why));

/** Runs `fn` with its paid call known as `slot` of this order. */
export const inSlot = (orderFile, slot, fn) => slots.run({ slot,
  file: path.join(path.dirname(orderFile), 'paid-pending.json') }, fn);

const readAll = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});

function put(at, entry) {
  const all = readAll(at.file);
  if (entry) all[at.slot] = entry; else delete all[at.slot];
  writeAtomic(at.file, `${JSON.stringify(all, null, 2)}\n`);
}

const forPerson = (at, had) => new Error(`${at.slot}: a paid call got no `
  + `answer and is filed for a person (paid-pending.json); it is not bought `
  + `again: ${had.why}`);

/** The answer of an earlier paid call, or null when it may be bought. */
async function settle(at, had, look) {
  if (!had.job) throw forPerson(at, had);
  const got = await look(had);
  if (got.png) {
    put(at, null);
    return { png: got.png, costUsd: had.costUsd };
  }
  if (got.gone) {
    put(at, null);
    return null;
  }
  const next = { ...had, looks: had.looks + 1 };
  if (next.looks >= LOOKS_MAX) {
    put(at, { ...next, job: null });
    throw forPerson(at, next);
  }
  put(at, next);
  throw new Error(`${at.slot}: the paid call is still open (${got.open}); `
    + 'nothing is bought again');
}

/** The slot of the paid call under way, or undefined. */
export const slotNow = () => slots.getStore()?.slot;

/** The slot with its order's folder: the same card of two orders is two. */
export function slotPlace() {
  const at = slots.getStore();
  return at && `${path.basename(path.dirname(at.file))}/${at.slot}`;
}

/** `buy()` once. `look(entry)` asks the provider about an accepted job:
 * { png }, { gone } (ended, not charged) or { open: why }. Outside a
 * slot, `buy` alone. */
export async function paidImage({ buy, look }) {
  const at = slots.getStore();
  if (!at) return buy();
  const had = readAll(at.file)[at.slot];
  if (had) {
    const got = await settle(at, had, look);
    if (got) return got;
  }
  try {
    return await buy();
  } catch (e) {
    // the paid door holds a send with no answer itself, with its row and
    // its release: a second hold here would outlast that release
    if (!e?.chargeUnknown || e.state === 'lost') throw e;
    const entry = { why: String(e.message), job: e.job ?? null,
      endpoint: e.endpoint, costUsd: e.costUsd, looks: 0,
      at: new Date().toISOString() };
    put(at, entry);
    throw e.job ? e : forPerson(at, entry);
  }
}
