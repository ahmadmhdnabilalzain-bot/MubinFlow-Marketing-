// The count and the row are kept over processes: nothing lost, nothing
// twice, and one matter asked from two is asked three times.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const WRITER = fileURLToPath(new URL('./fixtures/unread-writer.mjs',
  import.meta.url));
const folder = () => fs.mkdtempSync(path.join(os.tmpdir(), 'unread-'));
const run = (dir, who, n) => new Promise((done, fail) => {
  const child = spawn(process.execPath, ['--import', 'tsx', WRITER, dir,
    who, String(n)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { err += d; });
  child.on('close', (code) => (code ? fail(new Error(err))
    : done(Number(out))));
});
const json = (dir, name) => JSON.parse(fs.readFileSync(
  path.join(dir, 'people', name), 'utf8'));

test('80 matters over 2 processes leave 80 rows', async () => {
  const dir = folder();
  await Promise.all([run(dir, 'a', 40), run(dir, 'b', 40)]);
  assert.equal(json(dir, 'held.json').length, 80);
  assert.equal(Object.keys(json(dir, 'unread.json')).length, 80);
});

test('one matter from two processes: one row, three asks', async () => {
  const dir = folder();
  const asked = await Promise.all([run(dir, 'same', 1), run(dir, 'same', 1)]);
  assert.equal(asked[0] + asked[1], 3);
  assert.equal(json(dir, 'held.json').length, 1);
});
