// The record of one kept answer on disk (paid-answers.mjs): how it is
// written and read, its states, and when a broken one is bought anew.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const write = (file, record) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, JSON.stringify(record, (k, v) => (v?.type === 'Buffer'
    ? { $bytes: Buffer.from(v.data).toString('base64') }
    : v instanceof Uint8Array
      ? { $bytes: Buffer.from(v).toString('base64') } : v)));
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'),
  (k, v) => (v?.$bytes !== undefined ? Buffer.from(v.$bytes, 'base64') : v));
/** Writes the entry's record in `state`. */
export const save = (entry, state) => {
  entry.state = state;
  write(entry.file, { state, run: entry.run, refused: entry.refused,
    renewals: entry.renewals, renewedAt: entry.renewedAt, quiet: entry.quiet,
    done: entry.done, matter: entry.matter, cuts: entry.cuts,
    silent: entry.silent, got: entry.got });
};
export const entryOf = (file, run, rec) => ({ file, run, got: rec.got,
  state: rec.state, refused: rec.refused,
  renewals: rec.renewals, renewedAt: rec.renewedAt,
  quiet: rec.quiet, done: rec.done, matter: rec.matter, cuts: rec.cuts,
  silent: rec.silent });

/** How long after its last renewal an answer is not bought anew again. */
const WAITS = [0, 10, 60, 360].map((minutes) => minutes * 60_000);
export const nextAt = (r) => (r.renewedAt ?? 0)
  + WAITS[Math.min(r.renewals ?? 0, WAITS.length - 1)];
export const due = (r) => Date.now() >= nextAt(r);

/** The record at `file`. One that cannot be read is set aside under
 * another name, said in one line, and counts as none: bought once more. */
export function onFile(file) {
  try { return read(file); } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    const aside = `${file}.unreadable-${Date.now()}`;
    fs.renameSync(file, aside);
    console.warn(`paid answer cannot be read, set aside: ${aside}`);
    return null;
  }
}
