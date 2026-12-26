// The pictures paid for one card, filed beside the run (LEDGER 4k): two
// in all, over every pass and restart. A call that may have been sent is
// counted before it is made; one that was never sent is taken off.
import fs from 'node:fs';
import path from 'node:path';
import { openCall } from './paid-job.mjs';
import { keepJson, readKept } from './talks.mjs';

export const TRIES = 2;

/** { pictures: [{ file?, prompt, said?, faults?, held? }], verdict? } */
export function paidOf(out, card) {
  const file = path.join(out, `pictures-${card.id}.json`);
  const kept = readKept(file, { pictures: [] });
  return { ...kept, save() {
    keepJson(file, { pictures: this.pictures, verdict: this.verdict,
      round: this.round, told: this.told });
  } };
}

const neverSent = (e) => /usage refused/.test(String(e?.message))
  || openCall(e);

/** Buys one more picture by `buy()` and files it; null once both are
 * bought. Every call that may have been sent counts, so a stop can only
 * leave fewer pictures, never more. */
export async function bought(paid, out, card, prompt, buy) {
  if (paid.pictures.length >= TRIES) return null;
  const entry = { prompt };
  const n = paid.pictures.push(entry);
  paid.save();
  let img;
  try { img = await buy(); } catch (e) {
    if (neverSent(e)) {
      paid.pictures.splice(n - 1, 1);
      paid.save();
    }
    throw e;
  }
  // who made it, kept for the copy that is shown
  Object.assign(entry, { model: img.plan?.endpoint ?? 'picture seat',
    costUsd: img.costUsd });
  entry.file = `${card.id}-picture-${n}.png`;
  fs.writeFileSync(path.join(out, entry.file), img.png);
  paid.save();
  return { ...img, entry };
}

/** A filed picture's faults that no ruling lifts (none noted: all). */
export const heldOf = (p) => p.held ?? p.faults;

/** The filed picture to show: the fewest held faults, then the fewest. */
export const best = (paid) => paid.pictures.filter((p) => p.file && p.faults)
  .sort((a, b) => heldOf(a).length - heldOf(b).length
    || a.faults.length - b.faults.length)[0];
