// Small shared stand-ins of the probes of the judged-version channels.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had } from '../lib/had-testkit.mjs';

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
export const upWords = (task) => (task.startsWith('Rule on')
  ? '{"stands":false,"words":"stop it here"}' : had('I have the ruling.'));

/** As upWords, and a maker asked to make answers as a maker, not with
 * a confirmation. */
export const makerWords = (task) => (task.startsWith('The manager ruled')
  ? 'I will move it.' : upWords(task));

export const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
