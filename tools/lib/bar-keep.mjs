// What the bar test already paid for is kept by the hash of the model,
// the prompt and the bytes judged: the same question is not bought twice.
import { keptJson } from './needed-file.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

// a picture counts by its name and bytes, never by where it lay
const keyOf = (q) => sha(JSON.stringify([q.model, q.system, q.task,
  (q.files ?? []).map((f) => [f.name, f.type, sha(f.bytes ?? '')])]));

/** `ask(q)`, answered from `dir` when it was answered before (at no new
 * cost). Only an answer `good(r)` accepts is kept. No `dir`, no keep. */
export function keptAsk(dir, ask, good = () => true) {
  if (!dir) return ask;
  return async (q) => {
    const file = path.join(dir, `${keyOf(q).slice(0, 32)}.json`);
    const had = keptJson(file, 'kept reference answer', { dir });
    if (had !== null) return { ...had, costUsd: 0 };
    const r = await ask(q);
    if (good(r)) {
      fs.mkdirSync(dir, { recursive: true });
      writeAtomic(file, JSON.stringify(r));
    }
    return r;
  };
}
