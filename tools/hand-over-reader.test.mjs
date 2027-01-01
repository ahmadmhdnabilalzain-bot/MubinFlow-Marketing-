// The seats' answers to a hand-over in closed forms, and silence on the
// clock's one rhythm without end. Stand-in seats.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { tryLock } from './lib/file-lock.mjs';
import { writeOrderFile } from './lib/hand-edit.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
import { nextRound } from './lib/hand-over-round.mjs';
import { doc, GOOD, NEW, world } from './lib/hand-over-silent-testkit.mjs';

const filed = (w) => w.order().records.filter((r) => r.reworked)
  .map((r) => fs.readFileSync(path.join(w.dir, r.files[0]), 'utf8'));
const count = (w, k) => w.calls.filter((c) => c === k).length;
/** `hours` pass, the clock looking every six. */
async function pass(w, hours) {
  for (let h = 0; h < hours; h += 6) {
    w.later(361);
    await w.clock();
  }
}

for (const said of ["Happy to help, but I'd leave v1 as it is.",
  'I’m unable to change it.', 'Which screen do you mean?',
  '{"document":"A line."}', '{"kind":"other","document":"A line."}',
  '{"kind":"document","document":"..."}']) {
  test(`F1 not the closed form, nothing filed: ${said}`, async () => {
    const w = world({ make: () => said });
    await w.run();
    assert.deepEqual(filed(w), []);
    assert.equal(w.rows().length, 1);
  });
}

for (const text of ['No. 1 choice for Dubai families.',
  'Sorry we missed you. Book a new visit today.']) {
  test(`F2 a declared document is filed whatever it opens with: ${text}`,
    async () => {
      const w = world({ make: () => doc(text) });
      await w.run();
      assert.deepEqual(filed(w), [text]);
    });
}

test('F1 "cannot" is an answer and counts as a try', async () => {
  const w = world({ make: () => '{"kind":"cannot","why":"No facts."}' });
  await w.run();
  await w.run();
  assert.deepEqual(filed(w), []);
  assert.equal(count(w, 'make'), 2);
  assert.equal(w.rows().length, 1);
});

test('F3 a silent maker of the new text is asked without end', async () => {
  const w = world({ make: () => '' });
  await w.run();
  assert.equal(count(w, 'make'), 1, 'once at hour 0');
  await pass(w, 72);
  const at72 = count(w, 'make');
  await pass(w, 72);
  assert.ok(count(w, 'make') >= at72 + 8, `${at72}`);
  assert.equal(w.rows().length, 1);
  // silence was no try: its answer is still taken
  w.seats.make = () => doc(NEW);
  await pass(w, 24);
  assert.deepEqual(filed(w), [NEW]);
  assert.deepEqual(w.rows(), []);
});

test('F3 a checker of the new text silent twice still answers', async () => {
  const w = world({ check: () => '' });
  await w.run();
  await pass(w, 6);
  assert.equal(count(w, 'check'), 2);
  w.seats.check = GOOD.check;
  await pass(w, 24);
  assert.deepEqual(filed(w), [NEW]);
  assert.equal(count(w, 'make'), 1, 'the same text is read, none made anew');
  assert.deepEqual(w.rows(), []);
});

// rule (e): four silences, then the one above reads in the checker's place
test('F3 a checker silent four times: the manager reads it', async () => {
  const w = world({ check: () => '' });
  await w.run();
  w.seats.rule = () => '{"stands":true,"words":"It does what was ruled."}';
  await pass(w, 72);
  assert.equal(count(w, 'check'), 4);
  assert.deepEqual(filed(w), [NEW]);
  assert.equal(count(w, 'make'), 1, 'the same text is read, none made anew');
  assert.deepEqual(w.rows(), []);
});

// its two noes in the checker's place are the second refusal of free work:
// the manager is then asked of the ruling, and the talk ends on a row
test('F3 the manager reads no twice: asked again, never left', async () => {
  let n = 0;
  const w = world({ check: () => '', rule: () => JSON.stringify({
    stands: false, takeBack: false, words: `Name the line, ${n += 1}.` }) });
  await w.run();
  await pass(w, 240);
  assert.equal(count(w, 'rule'), 5, 'ruling, two reads, ruling, one read');
  assert.equal(count(w, 'make'), 3, 'free work refused twice: one more');
  assert.equal(count(w, 'check'), 12, 'four on each new text');
  assert.equal(w.rows().length, 1);
});

for (const words of ['...', '👍', '✓', '{}', 'null', '<br>']) {
  test(`F4 a verdict of no words is no answer: ${words}`, async () => {
    const w = world({ read: () => JSON.stringify({ 'website-design':
      { usable: true, words } }) });
    await w.run();
    assert.equal(w.rows().length, 1);
    const asked = w.calls.length;
    await w.run();
    await w.clock();
    assert.equal(w.calls.length, asked);
  });
}

test('an answer that reports an error is no ruling', async () => {
  const w = world({ rule: () =>
    '{"stands":false,"words":"Name it.","error":"model refused"}' });
  await w.run();
  assert.equal(w.order().talks[0].stands, undefined);
  assert.equal(w.rows().length, 1);
});

test('a rework that names no place for silence is refused', () => {
  assert.throws(() => nextRound({}, { files: ['a'] },
    { record: 'x' }), /silent/);
});

test('while a run holds the order, no one else asks', async () => {
  let release;
  const gate = new Promise((done) => { release = done; });
  const w = world({ read: () => gate.then(() => GOOD.read()) });
  const first = w.run();
  while (!w.calls.length) await new Promise((r) => setImmediate(r));
  const asked = w.calls.length;
  w.later(61);
  await w.clock();
  await w.run();
  assert.equal(w.calls.length, asked, w.calls.join(','));
  release();
  await first;
  assert.ok(w.calls.length > asked);
});

test('a write over a file another writer moved is refused', async () => {
  const w = world({ read: () => {
    const o = w.order();
    fs.writeFileSync(w.file, JSON.stringify({ ...o, note: 'theirs' }));
    return GOOD.read();
  } });
  await w.run();
  assert.equal(w.order().note, 'theirs');
});

test('a second run says who holds the order', async () => {
  let release;
  const gate = new Promise((done) => { release = done; });
  const w = world({ read: () => gate.then(() => GOOD.read()) });
  const first = w.run();
  while (!w.calls.length) await new Promise((r) => setImmediate(r));
  const said = await runHandOvers(w.file, {}, { ask: w.ask });
  release();
  await first;
  assert.match(said.join(' '),
    new RegExp(`held by run ${process.pid} since 20..-..-..T`));
  assert.equal(w.rows().length, 0);
});

test('a file that has the new round\'s name is not written over',
  async () => {
    const w = world({});
    const theirs = path.join(w.dir, 'doc.r2.md');
    fs.writeFileSync(theirs, 'Someone else wrote this.');
    await w.run();
    assert.equal(fs.readFileSync(theirs, 'utf8'), 'Someone else wrote this.');
    assert.deepEqual(filed(w), [NEW]);
  });

test('an answer paid while the order moved is not bought again', async () => {
  let moved = false;
  const w = world({ make: () => {
    if (!moved) {
      moved = true;
      const o = w.order();
      fs.writeFileSync(w.file, JSON.stringify({ ...o, note: 'theirs' }));
    }
    return doc(NEW);
  } });
  await w.run();
  w.later(11);
  await w.run();
  assert.equal(count(w, 'make'), 1, w.calls.join(','));
  assert.deepEqual(filed(w), [NEW]);
  assert.equal(w.order().note, 'theirs');
});

test('every writer of the order waits for its lock', () => {
  const w = world({});
  const release = tryLock(`${path.resolve(w.file)}.lock`);
  assert.ok(release);
  // held by a live process: this one, under another name
  fs.writeFileSync(`${path.resolve(w.file)}.lock`, JSON.stringify({
    pid: process.ppid, host: os.hostname(), token: 'theirs' }));
  const before = fs.readFileSync(w.file, 'utf8');
  assert.throws(() => writeOrderFile(w.file, { ...w.order(), note: 'x' }),
    /held by process/);
  assert.equal(fs.readFileSync(w.file, 'utf8'), before);
  fs.rmSync(`${path.resolve(w.file)}.lock`);
});

test('F5 a run killed early leaves a talk the clock takes up', async () => {
  const real = fs.renameSync;
  for (let k = 2; k <= 13; k += 1) {
    const w = world({});
    let writes = 0;
    fs.renameSync = (...a) => {
      writes += 1;
      if (writes >= k) throw new Error('killed');
      return real(...a);
    };
    await w.run().finally(() => { fs.renameSync = real; });
    if (!(w.order().talks ?? []).length) continue;
    await pass(w, 42);
    assert.ok(filed(w).length === 1 || w.rows().length === 1,
      `killed at write ${k}: ${w.calls.join(',')}`);
  }
});
