// Who made a card or preview picture is read from the record the maker
// wrote beside it, never from what a caller says (LEDGER 5bc, 4sf). A
// picture whose bytes have no record is refused.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const sha = (file) => crypto.createHash('sha256')
  .update(fs.readFileSync(file)).digest('hex');
const recordFile = (file) => path.join(path.dirname(file), 'made.json');

const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(recordFile(file), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw e;
  }
};

/** Called by the maker step that got `file` from its picture seat. */
export function recordMade(file, { model, costUsd }) {
  const was = read(file);
  was[path.basename(file)] = { sha256: sha(file), model,
    ...(costUsd === undefined ? {} : { costUsd }) };
  writeAtomic(recordFile(file), `${JSON.stringify(was, null, 2)}\n`);
}

/** Why `file` cannot be used; [] when its maker's record matches it. */
export function madeProblems(file) {
  if (!fs.existsSync(file)) return [`${path.basename(file)} is not on file`];
  const row = read(file)[path.basename(file)];
  return row?.model && row.sha256 === sha(file) ? []
    : [`${path.basename(file)} has no record of being made by a picture `
      + 'seat: it is refused (4sf, 5bc)'];
}
