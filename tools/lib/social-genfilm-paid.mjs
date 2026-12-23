// What a generated film has paid for is kept beside the piece, under
// the exact words and pictures it was asked with. A run that stops later
// (the join, a measure, the host) takes it up again instead of buying it
// twice; a changed ask is a new one. An answer that can never pass is
// not kept for ever: after REUSES takings it is bought anew.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

/** The paid doors of the film (social-genfilm-ports.mjs). */
export const PAID = ['speech', 'voiceCheck', 'shot', 'restyle',
  'dubRelip', 'music'];
export const REUSES = 4;

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 24);

// bytes in an ask count by what they hold, never by where they stand
function keyOf(name, args) {
  return sha(JSON.stringify([name, args], function hashed(k, v) {
    return Buffer.isBuffer(this[k]) ? sha(this[k]) : v;
  }));
}

const held = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
};

function keep(file, got) {
  const { bytes, content, files: _f, ...rest } = got;
  const body = bytes ?? content;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (body) fs.writeFileSync(`${file}.bin`, body);
  fs.writeFileSync(`${file}.json`, JSON.stringify({ uses: 0,
    bytes: Boolean(body), rest }));
}

function taken(file) {
  const was = held(`${file}.json`);
  if (!was || was.uses >= REUSES
    || (was.bytes && !fs.existsSync(`${file}.bin`))) return null;
  fs.writeFileSync(`${file}.json`, JSON.stringify({ ...was,
    uses: was.uses + 1 }));
  return { ...was.rest, ...(was.bytes
    ? { bytes: fs.readFileSync(`${file}.bin`) } : {}) };
}

/** `d` with each paid door answering from `dir` when the same was asked
 * before. A door that throws keeps nothing. */
export function paidOnce(d, dir) {
  const wrapped = PAID.filter((n) => d[n]).map((name) => [name,
    async (args) => {
      const file = path.join(dir, 'paid', keyOf(name, args));
      const had = taken(file);
      if (had) return had;
      const got = await d[name](args);
      keep(file, got);
      return got;
    }]);
  return { ...d, ...Object.fromEntries(wrapped) };
}
