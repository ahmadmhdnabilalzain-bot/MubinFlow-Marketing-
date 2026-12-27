// A journal of answered model and picture calls (LEDGER 4lc): each answer
// is filed beside the order before it is used, so a step stopped halfway
// replays it and pays for nothing twice. The key is the request's own
// content (files and bytes by their hash), the scope, and how many times
// that same request was made before in this run. A failed call, thrown
// or returned as `ok: false`, files nothing and is asked again.
import { boughtBytes, keepBought, keptPaid } from './needed-file.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** A request as stable text: bytes and named files by their content. */
/** A file sent with a call, by its bytes; by its name only where there is
 * no such file, never where it cannot be read. */
function sent(file) {
  try {
    return sha(fs.readFileSync(file));
  } catch (e) {
    if (e.code === 'ENOENT') return stable(file);
    throw e;
  }
}

function stable(v, key) {
  if (Buffer.isBuffer(v)) return sha(v);
  if (Array.isArray(v)) {
    return v.map((x) => (key === 'files' && typeof x === 'string'
      ? sent(x) : stable(x)));
  }
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort()
      .filter((k) => k !== 'channel' && k !== 'work')
      .map((k) => [k, stable(v[k], k)]));
  }
  return v;
}

const pack = (_k, v) => (v?.type === 'Buffer' && Array.isArray(v.data)
  ? { $b64: Buffer.from(v.data).toString('base64') } : v);
const unpack = (_k, v) => (typeof v?.$b64 === 'string'
  ? Buffer.from(v.$b64, 'base64') : v);

/** Told of each answer replayed from file: a probe counting what a run
 * buys again cannot see those. */
export const onReplay = new Set();

/** `call(req)` with its answers kept in `dir` under `scope`. */
export function journaled(dir, scope, call) {
  const seen = new Map();
  return async (req) => {
    const same = sha(JSON.stringify([scope, stable(req)]));
    const n = seen.get(same) ?? 0;
    seen.set(same, n + 1);
    const file = path.join(dir, `${same.slice(0, 32)}-${n}.json`);
    // a bought picture noted as such: deleted, it is held, not bought anew
    const paid = scope === 'image';
    const look = paid ? boughtBytes : keptPaid;
    const kept = look(file, 'journalled answer', { dir });
    const had = kept === null ? null
      : JSON.parse(kept.toString('utf8'), unpack);
    if (had !== null) {
      onReplay.forEach((told) => told(req));
      return had;
    }
    const answer = await call(req);
    if (answer?.ok === false) {
      // nothing was filed: the same request again takes the same place
      if (seen.get(same) === n + 1) seen.set(same, n);
      return answer;
    }
    fs.mkdirSync(dir, { recursive: true });
    const text = JSON.stringify(answer, pack);
    if (paid) keepBought(file, text);
    else writeAtomic(file, text);
    return answer;
  };
}
