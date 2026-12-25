// Several processes ask at the same moment: two sends of one ask at most.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

const KEYS = 300;
const lib = new URL('./lib/paid-asks.mjs', import.meta.url).href;
const child = (dir, start) => `import { asking } from '${lib}';
while (Date.now() < ${start});
const got = [];
for (let k = 0; k < ${KEYS}; k++) {
  if (asking('${dir}', 'k' + k).refused === undefined) got.push(k);
}
process.stdout.write(JSON.stringify(got));`;

const run = (code) => new Promise((done, fail) => {
  const p = spawn(process.execPath, ['--input-type=module', '-e', code]);
  let out = '';
  let err = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { err += d; });
  p.on('close', (c) => (c ? fail(new Error(err))
    : done(JSON.parse(out))));
});

test('processes asking at once get two sends of an ask', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'race-'));
  const start = Date.now() + 1500;
  const got = await Promise.all(Array.from({ length: 6 },
    () => run(child(dir, start))));
  const sends = new Map();
  for (const k of got.flat()) sends.set(k, (sends.get(k) ?? 0) + 1);
  assert.equal(sends.size, KEYS);
  assert.deepEqual([...sends.values()].filter((n) => n !== 2), []);
});
