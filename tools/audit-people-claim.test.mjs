// A casting claim left by a run that stopped never holds up a later one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { bibleOf, filePerson } from './lib/people-cast.mjs';
import { claimed } from './lib/people-casting.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ac-'));
const left = (dir, text, ageMs = 0) => {
  const file = path.join(dir, 'cast', 'char-9.claim');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  const at = new Date(Date.now() - ageMs);
  fs.utimesSync(file, at, at);
  return file;
};
const soon = (p) => Promise.race([p, new Promise((r) =>
  setTimeout(() => r('still waiting'), 2000).unref())]);

for (const [name, text, age] of [
  ['under this process id after a restart', String(process.pid), 0],
  ['with no process id written, long ago', '', 120_000]]) {
  test(`a claim left ${name} is taken over`, async () => {
    const dir = tmp();
    const file = left(dir, text, age);
    assert.equal(await soon(claimed(dir, 'char-9', async () => 'made', 20)),
      'made');
    assert.equal(fs.existsSync(file), false);
    fs.rmSync(dir, { recursive: true });
  });
}
