// Small shared stand-ins of the probes of the judged-version channels.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, lifting } from '../lib/had-testkit.mjs';

/** A test context's `after`, run by `done`. */
export function ends() {
  const list = [];
  return { after: (f) => list.push(f), done: () => list.forEach((f) => f()) };
}

export const temp = (t, name) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), name));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

/** A seat's words in a ruling: the ruling itself, or having it. */
export const upWords = (task) => lifting(task) ?? (task.startsWith('Rule on')
  ? '{"stands":false,"words":"stop it here"}' : had('I have the ruling.'));

/** As upWords; a maker told of the ruling takes it on in its own words,
 * and the judge asked to check the new work says yes. */
export const makerWords = (task) => {
  if (task.startsWith('The manager ruled')) {
    return '{"takes": true, "words": "I will move it."}';
  }
  return task.includes('"settled"')
    ? '{"settled": true, "words": "It is right now."}' : upWords(task);
};

export const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
