// The accepted answer of a page's shader is kept by what was asked, so a
// rebuild of the page asks the model for nothing.
import { keptJson } from './needed-file.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

/** `model` answered from `dir` for a brief already accepted there.
 * `keep(reply)` files an accepted answer. No `dir`: nothing is kept. */
export function keptShader(dir, brief, model) {
  if (!dir) return { model, keep: () => {} };
  const key = crypto.createHash('sha256').update(JSON.stringify([brief.text,
    brief.colours ?? null, brief.controls])).digest('hex').slice(0, 24);
  const file = path.join(dir, `${key}.json`);
  const had = keptJson(file, 'kept shader answer', { dir })?.reply ?? null;
  // a kept answer that no longer passes is asked for again
  const replay = async (req) => (had && req.attempt === 1 ? had
    : model?.(req));
  return { model: model || had ? replay : undefined,
    keep: (reply) => {
      fs.mkdirSync(dir, { recursive: true });
      writeAtomic(file, JSON.stringify({ reply }));
    } };
}
