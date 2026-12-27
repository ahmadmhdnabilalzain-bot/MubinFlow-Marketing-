// The one lock: a dead holder frees it, a live one never by age, an empty
// one by age; waiting ends and says so. A kill inside lets the next in.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { BEAT_MS, faultRefresher, seenBy, tryLock, UNASKED_MS, withFile }
  from './lib/file-lock.mjs';

const at = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fl-')),
  'x.lock');
/** A watcher first looked `ms` ago and the stamp has not changed since. */
const watched = (file, ms = UNASKED_MS + 1000) => {
  assert.equal(tryLock(file), null);
  const seen = JSON.parse(fs.readFileSync(seenBy(file), 'utf8'));
  seen.at = String(BigInt(seen.at) - BigInt(ms) * 1000000n);
  fs.writeFileSync(seenBy(file), JSON.stringify(seen));
};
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

// a holder that cannot be asked by its pid: judged by its refresh alone
for (const [name, mark] of [['another boot', { boot: 'another boot' }],
  ['another pid namespace', { space: 'pid:[1]' }],
  ['another host', { host: 'elsewhere', space: 'pid:[1]' }]]) {
  test(`${name}: held while refreshed, freed once the beats stop`, () => {
    const file = at();
    const boot = fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8')
      .trim();
    // a pid with no process here: it says nothing of the holder
    const { pid } = spawnSync(process.execPath, ['-e', '']);
    fs.writeFileSync(file, JSON.stringify({ pid, host: os.hostname(), boot,
      ...mark }));
    // however old its stamp looks, it is watched before it is judged
    old(file);
    watched(file, UNASKED_MS - 5000);
    assert.equal(tryLock(file), null);
    fs.utimesSync(file, new Date(), new Date());
    watched(file);
    assert.equal(typeof tryLock(file), 'function');
  });
}

test('a holder busy in a synchronous child still refreshes', async () => {
  const file = at();
  const url = new URL('./lib/file-lock.mjs', import.meta.url).href;
  const holder = spawn(process.execPath, ['--input-type=module', '-e',
    `import { tryLock } from '${url}';
    import { spawnSync } from 'node:child_process';
    tryLock(${JSON.stringify(file)});
    process.stdout.write('held');
    spawnSync('sleep', ['60']);`], { detached: true });
  await new Promise((r) => holder.stdout.once('data', r));
  old(file);
  await new Promise((r) => setTimeout(r, BEAT_MS + 3000));
  assert.ok(Date.now() - fs.statSync(file).mtimeMs < BEAT_MS);
  // killed outright: the beats stop with it, and it is freed at once
  process.kill(-holder.pid, 'SIGKILL');
  await new Promise((r) => holder.once('exit', r));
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

test('a jump of the watcher\'s clock takes no refreshed lock', (t) => {
  const file = at();
  // a holder that cannot be asked, its lock just refreshed
  fs.writeFileSync(file, JSON.stringify({ pid: 1, host: 'elsewhere',
    boot: 'another', space: 'pid:[1]' }));
  const real = Date.now;
  t.after(() => { Date.now = real; });
  Date.now = () => real() + 2 * UNASKED_MS;
  assert.equal(tryLock(file), null);
});

test('a write lock held through a long call is refreshed too', async () => {
  const file = at().replace('.lock', '.json');
  const lock = `${file}.lock`;
  const url = new URL('./lib/file-lock.mjs', import.meta.url).href;
  const holder = spawn(process.execPath, ['--input-type=module', '-e',
    `import { withFile } from '${url}';
    import { spawnSync } from 'node:child_process';
    withFile(${JSON.stringify(file)}, () => {
      process.stdout.write('held');
      spawnSync('sleep', ['60']);
    });`], { detached: true });
  await new Promise((r) => holder.stdout.once('data', r));
  old(lock);
  await new Promise((r) => setTimeout(r, BEAT_MS + 3000));
  assert.ok(Date.now() - fs.statSync(lock).mtimeMs < BEAT_MS);
  process.kill(-holder.pid, 'SIGKILL');
  await new Promise((r) => holder.once('exit', r));
});

test('a refresher that dies is started again for what is held', async () => {
  const file = at();
  const release = tryLock(file);
  await faultRefresher();
  old(file);
  await new Promise((r) => setTimeout(r, BEAT_MS + 3000));
  assert.ok(Date.now() - fs.statSync(file).mtimeMs < BEAT_MS);
  release();
});

test('locks a dead holder left together are waited for once', () => {
  const mark = (start) => JSON.stringify({ pid: 1, host: 'elsewhere',
    boot: 'gone', space: 'pid:[1]', start });
  const [first, second, alive, other] = [at(), at(), at(), at()];
  for (const [file, start] of [[first, '7'], [second, '7'], [alive, '7'],
    [other, '8']]) {
    fs.writeFileSync(file, mark(start));
    old(file);
  }
  // one refreshed since: whoever touches it is not the holder judged dead
  fs.utimesSync(alive, new Date(), new Date());
  watched(first);
  assert.equal(typeof tryLock(first), 'function');
  assert.equal(typeof tryLock(second), 'function');
  assert.equal(tryLock(alive), null);
  assert.equal(tryLock(other), null);
});
