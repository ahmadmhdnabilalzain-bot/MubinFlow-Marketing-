// A make whose send never left is no make: a maker that was silent run
// after run is asked again, and the piece is made when it answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openGate } from './lib/pre-make.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';

const dirOf = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unsent-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const run = (dir, render) => generate(job({ kind: 'picture',
  madeBy: 'gateway', premakeConfig: openGate() }),
{ config: config(false), model: fakeModel({}, []), render,
  folder: { dir } });
const made = async () => ({ content: 'made', model: 'm', route: 'fal',
  files: [{ name: 'x.png', bytes: Buffer.from('x') }] });

test('a maker silent five runs, sending nothing, then makes it', async (t) => {
  const dir = dirOf(t);
  let asked = 0;
  const silent = async () => {
    asked += 1;
    throw new Error('the seat did not answer');
  };
  for (let i = 0; i < 5; i += 1) {
    await assert.rejects(run(dir, silent), /did not answer/);
  }
  assert.equal(asked, 5);
  const got = await run(dir, made);
  assert.equal(String(got.content), 'made');
  const rows = ['held.json', 'order.json'].map((n) => path.join(dir, n))
    .filter((n) => fs.existsSync(n));
  assert.deepEqual(rows.map((n) => fs.readFileSync(n, 'utf8'))
    .filter((x) => x.includes('nothing is on file')), []);
});
