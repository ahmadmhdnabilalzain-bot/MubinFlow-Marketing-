// The one place that says which files can hold a talk, for the delivery
// gate and the held sweep alike: every `.json` under a folder. A name
// cannot be trusted to say which: a talk also lies inside a record, and
// a cut file no longer says what it held. So each is read, and one that
// cannot be read is given back with why, never left out.
import fs from 'node:fs';
import path from 'node:path';
import { parseJson } from './own-record.mjs';

export const canHoldTalk = (file) => String(file).endsWith('.json');

/** How long a file that may be half way through a write is given. */
const SETTLE_MS = 300;
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0,
  0, ms);

/** A superseded copy is filed under `.json` whatever it is: a page or a
 * picture there was never JSON. An empty or cut one still counts. */
const neverJson = (file, text) => path.basename(path.dirname(file))
  === 'superseded' && /^(\s*<|\ufffdPNG|\ufffd\ufffd\ufffd)/.test(text);

function once(file) {
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
    return { file, value: parseJson(text) };
  } catch (e) {
    if (e.code === 'EISDIR' || neverJson(file, text)) return null;
    return { file, why: e.message };
  }
}

/** A file that does not read is read once more before it counts: it may
 * be being written. */
function read(file) {
  const first = once(file);
  if (first?.why === undefined) return first;
  nap(SETTLE_MS);
  return once(file);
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
