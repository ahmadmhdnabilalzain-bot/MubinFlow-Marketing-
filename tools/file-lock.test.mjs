// The one lock: a dead holder frees it, a live one never by age, an empty
// one by age; waiting ends and says so. A kill inside lets the next in.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { tryLock, UNASKED_MS, withFile } from './lib/file-lock.mjs';

const at = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fl-')),
  'x.lock');
const old = (file) => {
  const past = new Date(Date.now() - 10 * UNASKED_MS);
  fs.utimesSync(file, past, past);
};

test('a live holder keeps its lock however old it is', () => {
  const file = at();
  fs.writeFileSync(file, JSON.stringify({ pid: process.pid,
    host: os.hostname() }));
  old(file);
  assert.equal(tryLock(file), null);
});

test('a dead holder is taken over at once', () => {
  const file = at();
  const { pid } = spawnSync(process.execPath, ['-e', '']);
  fs.writeFileSync(file, JSON.stringify({ pid, host: os.hostname() }));
  assert.equal(typeof tryLock(file), 'function');
});

test('an empty or cut lock names nobody living: freed at once', () => {
  for (const text of ['', '{"pid":']) {
    const file = at();
    fs.writeFileSync(file, text);
    assert.equal(typeof tryLock(file), 'function');
  }
});

test('a pid now used by another program holds nothing', () => {
  const file = at();
  fs.writeFileSync(file, JSON.stringify({ pid: process.pid,
    host: os.hostname(), start: '1' }));
  assert.equal(typeof tryLock(file), 'function');
});

test('a lock from before a restart holds nothing', () => {
  const file = at();
  fs.writeFileSync(file, JSON.stringify({ pid: process.pid,
    host: os.hostname(), boot: 'another boot' }));
  assert.equal(typeof tryLock(file), 'function');
});

test('an async body is refused before it runs', async () => {
  const file = at().replace('.lock', '.json');
  let ran = false;
  assert.throws(() => withFile(file, async () => { ran = true; }),
    /may not wait/);
  await new Promise((r) => setImmediate(r));
  assert.equal(ran, false);
});

test('no caller hands the lock an async body', () => {
  const dir = new URL('./lib/', import.meta.url);
  const hands = /withFile\([^;]{0,120}?,\s*async\b/;
  assert.match('withFile(file, async () => 1)', hands);
  const bad = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs')
    && hands.test(fs.readFileSync(
      new URL(f, dir), 'utf8')));
  assert.deepEqual(bad, []);
});

test('the wait ends, names the holder and writes nothing', () => {
  const file = at().replace('.lock', '.json');
  const release = tryLock(`${file}.lock`);
  let ran = false;
  assert.throws(() => withFile(file, () => { ran = true; }, 60),
    new RegExp(`held by process ${process.pid}: waited`));
  assert.equal(ran, false);
  release();
});

test('a kill inside the lock lets the next one in', () => {
  const file = at().replace('.lock', '.json');
  const lib = new URL('./lib/file-lock.mjs', import.meta.url).href;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { withFile } from ${JSON.stringify(lib)};
    withFile(${JSON.stringify(file)}, () => process.kill(process.pid,
      'SIGKILL'));`]);
  assert.equal(child.signal, 'SIGKILL');
  assert.ok(fs.existsSync(`${file}.lock`), 'the dead one left its lock');
  assert.equal(withFile(file, () => 'in'), 'in');
});
