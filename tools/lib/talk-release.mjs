// The answer to a tool run's talk-held alarm: every held talk filed in the
// order's folder is reopened by the one way there is (talk-ruling.mjs),
// with the releaser's words, and saved where it was.
import fs from 'node:fs';
import path from 'node:path';
import { held, reopen } from './talk-ruling.mjs';
import { keepJson, readKept } from './talks.mjs';

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns)
  && typeof v.state === 'string';

/** `value` with each held talk in it reopened; their ids go to `done`. */
function released(value, words, by, done) {
  if (!value || typeof value !== 'object') return value;
  if (isTalk(value)) {
    if (!held(value)) return value;
    done.push(value.id);
    return reopen(value, words, by);
  }
  for (const [k, v] of Object.entries(value)) {
    value[k] = released(v, words, by, done);
  }
  return value;
}

/** The ids of the talks reopened under `dir`; only files that hold a talk
 * are read, so another file's fault is not this answer's. */
export function releaseHeld(dir, words, by) {
  const done = [];
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (!file.endsWith('.json')
      || !fs.readFileSync(file, 'utf8').includes('"turns"')) continue;
    const before = done.length;
    const value = released(readKept(file, null), words, by, done);
    if (done.length > before) keepJson(file, value);
  }
  return done;
}
