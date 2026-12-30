// Work made is filed the moment it is made, marked as waiting for its
// confirmation: a late yes goes on with the same work, and nothing is made
// or paid for twice. Nothing filed this way is signed or reaches a client:
// it lies beside the talks, never in the record, and is removed when the
// work finishes.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const pack = (v) => JSON.stringify(v, function bytes(key, x) {
  const raw = this[key];
  return Buffer.isBuffer(raw) ? { $bytes: raw.toString('base64') } : x;
});
const unpack = (text) => JSON.parse(text, (_, x) => (x?.$bytes === undefined
  ? x : Buffer.from(x.$bytes, 'base64')));

/** `{ get(), put(work), drop() }` on `file`; in memory where there is
 * none. */
export function waitingAt(file) {
  let held;
  const get = () => {
    if (!file) return held && unpack(held).work;
    return fs.existsSync(file)
      ? unpack(fs.readFileSync(file, 'utf8')).work : undefined;
  };
  const put = (work) => {
    held = pack({ waiting: true, work });
    if (!file) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    // two runs may file the same piece: each through its own temp file
    writeAtomic(file, held);
  };
  const drop = () => {
    held = undefined;
    if (file) fs.rmSync(file, { force: true });
  };
  return { get, put, drop };
}
