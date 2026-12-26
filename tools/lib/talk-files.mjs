// The one place that says which files can hold a talk, for the delivery
// gate and the held sweep alike: every `.json` under a folder. A name
// cannot be trusted to say which: a talk also lies inside a record, and
// a cut file no longer says what it held. So each is read, and one that
// cannot be read is given back with why, never left out.
import fs from 'node:fs';
import path from 'node:path';

export const canHoldTalk = (file) => String(file).endsWith('.json');

function read(file) {
  try {
    return { file, value: JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch (e) {
    return e.code === 'EISDIR' ? null : { file, why: e.message };
  }
}

/** `{ file, value }` or `{ file, why }` for each, under `dir`. */
export function talkFiles(dir) {
  let names;
  try {
    names = fs.readdirSync(dir, { recursive: true });
  } catch (e) {
    return [{ file: dir, why: e.message }];
  }
  return names.map(String).filter(canHoldTalk)
    .map((n) => read(path.join(dir, n))).filter(Boolean);
}
