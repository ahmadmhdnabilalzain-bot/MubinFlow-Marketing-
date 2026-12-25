// A journal of answered model and picture calls (LEDGER 4lc): each answer
// is filed beside the order before it is used, so a step stopped halfway
// replays it and pays for nothing twice. The key is the request's own
// content (files and bytes by their hash), the scope, and how many times
// that same request was made before in this run. A failed call, thrown
// or returned as `ok: false`, files nothing and is asked again.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { HAVE_ASK } from './talks.mjs';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** A request as stable text: bytes and named files by their content. */
function stable(v, key) {
  if (Buffer.isBuffer(v)) return sha(v);
  if (Array.isArray(v)) {
    return v.map((x) => (key === 'files' && typeof x === 'string'
      && fs.existsSync(x) ? sha(fs.readFileSync(x)) : stable(x)));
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

/** A side that has not yet said it has the ruling. */
const unheard = (req, answer) => String(req?.task).includes(HAVE_ASK)
  && /"confirmed"\s*:\s*false\b/.test(String(answer?.text ?? ''));

/** `call(req)` with its answers kept in `dir` under `scope`. */
export function journaled(dir, scope, call) {
  const seen = new Map();
  return async (req) => {
    const same = sha(JSON.stringify([scope, stable(req)]));
    const n = seen.get(same) ?? 0;
    seen.set(same, n + 1);
    const file = path.join(dir, `${same.slice(0, 32)}-${n}.json`);
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'), unpack);
    }
    const answer = await call(req);
    // a yes not yet given is no answer to keep: it is asked again
    if (answer?.ok === false || unheard(req, answer)) return answer;
    fs.mkdirSync(dir, { recursive: true });
    writeAtomic(file, JSON.stringify(answer, pack));
    return answer;
  };
}
