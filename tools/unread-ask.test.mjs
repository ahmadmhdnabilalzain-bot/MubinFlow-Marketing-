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
  () => askRead({ root: dir, order: 'J', matter: 'J/one', seat: 'copywriter',
    ask,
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

test('the row says what to do, the error last', async () => {
  const dir = folder();
  await side(slow('no', []), dir, 1);
  assert.match(json(dir, 'held.json')[0].why, new RegExp('^One of job J is '
    + "held: the judge's answer could not be used and nothing passed\\. "
    + 'Release it and the judge is asked again \\(.*\\)\\.$'));
});

const START = Date.parse('2026-01-01T00:00:00Z');
const after = (minutes) => new Date(START + minutes * 60_000).toISOString();

/** Passes every five minutes over `dir`; what the judge does is `judge`. */
async function passes(dir, judge, from, to) {
  for (let m = from; m <= to; m += 5) {
    await askRead({ root: dir, order: 'J', matter: 'J/one', seat: 'copywriter',
      now: after(m), ask: judge,
      read: (a) => (a === 'yes' ? { kind: 'passed', a }
        : { kind: 'unreadable', why: 'no' }) }).catch(() => {});
  }
}
const down = (calls) => async () => {
  calls.push(1);
  throw new Error('overloaded');
};
const rowsIn = (dir) => (fs.existsSync(path.join(dir, 'people', 'held.json'))
  ? json(dir, 'held.json') : []);
const TWO_DAYS = 2880;

/** Two days of a judge that is down: about ten calls, one row. */
async function quietly(dir, from) {
  const calls = [];
  await passes(dir, down(calls), from, from + TWO_DAYS);
  assert.ok(calls.length >= 9 && calls.length <= 12, `${calls.length} calls`);
  assert.equal(rowsIn(dir).length, 1);
  assert.equal(rowsIn(dir)[0].clock, true);
}

test('an outage is no asking: the good judge is asked afterwards',
  async () => {
    const dir = folder();
    await passes(dir, down([]), 0, 0);
    assert.equal(rowsIn(dir).length, 0);
    let got;
    await passes(dir, async () => { got = true; return 'yes'; }, 10, 10);
    assert.equal(got, true);
    assert.equal(json(dir, 'unread.json')['J/one'].asks, 0);
  });

test('down from the start: paced by the clock, one row', async () => {
  const dir = folder();
  const calls = [];
  await passes(dir, down(calls), 0, 5);
  assert.equal(calls.length, 1);
  assert.equal(rowsIn(dir).length, 0);
  await passes(dir, down(calls), 10, 60);
  assert.equal(rowsIn(dir).length, 1);
  assert.match(rowsIn(dir)[0].why, new RegExp('^The judge of one of job J '
    + 'cannot be reached; it is tried again every 6 hours by itself; '
    + 'nothing passed\\.$'));
  await quietly(folder(), 0);
});

test('held for an unread answer, then down: one row', async () => {
  const dir = folder();
  await passes(dir, async () => 'no', 0, 0);
  assert.equal(rowsIn(dir).length, 1);
  await quietly(dir, 5);
});

test("one row, and its words follow the last true reason", async () => {
  const dir = folder();
  const why = () => rowsIn(dir).map((r) => r.why);
  await passes(dir, async () => 'no', 0, 0);
  assert.match(why()[0], /answer could not be used/);
  await passes(dir, down([]), 5, 120);
  assert.equal(why().length, 1);
  assert.match(why()[0], /cannot be reached/);
  await passes(dir, async () => 'no', 125, 800);
  assert.equal(why().length, 1);
  assert.match(why()[0], /answer could not be used/);
});

test('the row released, then down: called at once, one row', async () => {
  const dir = folder();
  await passes(dir, async () => 'no', 0, 0);
  fs.writeFileSync(path.join(dir, 'people', 'held.json'), '[]');
  const calls = [];
  await passes(dir, down(calls), 5, 5);
  assert.equal(calls.length, 1);
  await quietly(dir, 10);
});

test('a readable answer after an outage closes the row', async () => {
  const dir = folder();
  await passes(dir, down([]), 0, 60);
  assert.equal(rowsIn(dir).length, 1);
  const calls = [];
  await passes(dir, async () => { calls.push(1); return 'yes'; }, 65, 360);
  assert.equal(calls.length >= 1, true);
  assert.deepEqual(rowsIn(dir), []);
  assert.deepEqual(json(dir, 'unread.json')['J/one'].out, undefined);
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
