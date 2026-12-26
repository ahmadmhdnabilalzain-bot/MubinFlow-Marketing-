// The count and the row are kept over processes: nothing lost, nothing
// twice, and one matter asked from two is asked twice.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { askRead } from './lib/unread-ask.mjs';

const side = (ask, dir, n) => Promise.allSettled(Array.from({ length: n },
  () => askRead({ root: dir, order: 'J', matter: 'J/one', seat: 's', ask,
    read: (a) => (a === 'yes' ? { kind: 'passed', a }
      : { kind: 'unreadable', why: 'no' }) })));
const slow = (said, asked) => async () => {
  asked.push(1);
  await new Promise((done) => setTimeout(done, 100));
  return said;
};

test('three at once with a good judge: one asking, three answers',
  async () => {
    const asked = [];
    const dir = folder();
    const got = await side(slow('yes', asked), dir, 3);
    assert.deepEqual(got.map((g) => g.value?.a), ['yes', 'yes', 'yes']);
    assert.equal(asked.length, 1);
    assert.equal(fs.existsSync(path.join(dir, 'people', 'held.json')), false);
  });

test('three at once with a silent judge: two askings, one row', async () => {
  const asked = [];
  const dir = folder();
  const got = await side(slow('no', asked), dir, 3);
  assert.equal(got.filter((g) => g.reason?.held).length, 3);
  assert.equal(asked.length, 2);
  assert.equal(json(dir, 'held.json').length, 1);
});

test('an asking whose process died counts as ended unread', async () => {
  const asked = [];
  const dir = folder();
  fs.mkdirSync(path.join(dir, 'people'));
  fs.writeFileSync(path.join(dir, 'people', 'unread.json'), JSON.stringify(
    { 'J/one': { asks: 0, pending: { pid: 999999999, token: 'x' } } }));
  await side(slow('no', asked), dir, 1);
  assert.equal(asked.length, 1);
});

test('an outage is no asking: the good judge is asked afterwards',
  async () => {
    const dir = folder();
    const down = async () => { throw new Error('overloaded'); };
    for (let n = 0; n < 3; n += 1) {
      const [got] = await side(down, dir, 1);
      assert.match(got.reason.message, /overloaded/);
    }
    assert.equal(fs.existsSync(path.join(dir, 'people', 'held.json')), false);
    const [got] = await side(slow('yes', []), dir, 1);
    assert.equal(got.value.a, 'yes');
  });

test('the row says what to do, the error last', async () => {
  const dir = folder();
  await side(slow('no', []), dir, 1);
  assert.match(json(dir, 'held.json')[0].why, new RegExp('^One of job J is '
    + "held: the judge's answer could not be used and nothing passed\\. "
    + 'Release it and the judge is asked again \\(.*\\)\\.$'));
});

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

test('one matter from two processes: one row, two asks', async () => {
  const dir = folder();
  const asked = await Promise.all([run(dir, 'same', 1), run(dir, 'same', 1)]);
  assert.equal(asked[0] + asked[1], 2);
  assert.equal(json(dir, 'held.json').length, 1);
});
