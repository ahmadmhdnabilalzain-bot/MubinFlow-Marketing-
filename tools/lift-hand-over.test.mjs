// A reader's objection to a handed document, ruled "stands": it goes only
// for taste by both seats; else the talk stays unsettled with one row,
// until a next version with other words. The same words stay held.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { clockHandOvers } from './lib/hand-over-clock.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-lift-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1', records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  return file;
}
/** Version 2 of the copy, saying `words`. */
function nextVersion(file, words) {
  fs.writeFileSync(path.join(path.dirname(file), 'copy.md'), words);
  const next = read(file);
  next.records.find((r) => r.kind === 'sign-off').version = 2;
  fs.writeFileSync(file, JSON.stringify(next));
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = (f) => (read(f).approvals ?? []).filter((r) => r.kind === 'held');

const asks = (both) => async (q) => {
    const lift = lifting(q.task);
    if (lift) return { text: both(q.task, lift) };
    if (q.task.includes('Rule on it')) return { text: ruled('Use it.') };
    if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
    if (q.task.includes('Answer the open')) return { text: 'For phones.' };
    return { text: JSON.stringify({ 'website-copy': { usable: false,
      words: 'The opening is heavy to look at.' } }) };
};
const run = async (file, both) => runHandOvers(file, { 'job-number': 'J-1' },
  { ask: asks(both) });

test('taste by both seats goes', async () => {
  const file = order();
  const left = await run(file, (_t, lift) => lift);
  assert.deepEqual(left, []);
  assert.equal(read(file).talks[0].lifted, true);
});

for (const [name, both] of [
  ['a hard fault', (t) => lifting(t, 'claim')],
  ['silence', () => '']]) {
  test(`${name}: the talk stays unsettled with one row`, async () => {
    const file = order();
    const left = await run(file, both);
    assert.equal(left.length, 1);
    await run(file, both);
    assert.equal(rows(file).length, 1);
    assert.match(rows(file)[0].why, /lifts nothing/);
    nextVersion(file, 'A plainer hero line.');
    await run(file, (_t, lift) => lift);
    assert.equal(rows(file).length, 0, 'the next version clears it');
    assert.deepEqual(handOverProblems(read(file)), []);
  });
  test(`${name}: the same words as a next version stay held`, async () => {
    const file = order();
    await run(file, both);
    nextVersion(file, 'The hero line.');
    await run(file, (_t, lift) => lift);
    assert.equal(rows(file).length, 1, 'held with its row');
    assert.match(rows(file)[0].why, /same words came back/);
    assert.notDeepEqual(handOverProblems(read(file)), []);
  });
  test(`${name}: the same words filed anew at round 1 stay held`, async () => {
    const file = order();
    await run(file, both);
    // as the make flow files a remake: the old records go, rounds restart
    const next = read(file);
    for (const r of next.records) {
      if (r.artifact === 'website-copy') r.round = 1;
      if (r.kind === 'sign-off') r.version = 2;
    }
    fs.writeFileSync(file, JSON.stringify(next));
    let asked = 0;
    await run(file, (_t, lift) => {
      asked += 1;
      return lift;
    });
    assert.equal(asked, 0, 'nobody is asked');
    assert.equal(rows(file).length, 1, 'held with its one row');
    assert.notDeepEqual(handOverProblems(read(file)), []);
  });
}

test('one taste and one hard fault: both stay, and the row says so',
  async () => {
    const file = order();
    const both = (t) => {
      const got = JSON.parse(lifting(t));
      got.sentences[0].faults[0].kind = 'claim';
      return JSON.stringify(got);
    };
    assert.equal((await run(file, both)).length, 1);
    assert.match(rows(file)[0].why, /Every fault stays, any of taste too/);
  });

/** Moves the seats' silence `minutes` into the past. */
function later(file, minutes) {
  const order = read(file);
  for (const t of order.talks) {
    for (const row of [t.lifting?.own, t.lifting?.second]) {
      if (row?.since !== undefined) row.since -= minutes * 60_000;
    }
  }
  fs.writeFileSync(file, JSON.stringify(order));
}

test('silent, then answers: the clock asks, it lifts and no row stays',
  async () => {
    const file = order();
    await run(file, () => '');
    assert.equal(rows(file).length, 1);
    later(file, 11);
    await clockHandOvers(file, 'J-1', { ask: asks((_t, lift) => lift) });
    assert.equal(read(file).talks[0].lifted, true);
    assert.equal(rows(file).length, 0);
  });

test('silent for ever: asked at 10 min, 1 h, 6 h, 12 h, 18 h; one row; a '
  + "person's ruling stops it", async () => {
  const file = order();
  let asked = 0;
  const silent = () => {
    asked += 1;
    return '';
  };
  await run(file, silent);
  // the time since the first asking at each look, and whether it is due
  let at = 0;
  const look = async (minutes) => {
    later(file, minutes - at);
    at = minutes;
    const before = asked;
    await clockHandOvers(file, 'J-1', { ask: asks(silent) });
    return asked - before;
  };
  for (const due of [10, 60, 360, 720, 1080, 1440]) {
    assert.equal(await look(due - 1), 0, `not yet at ${due - 1} min`);
    // two tries an asking
    assert.equal(await look(due + 1), 2, `asked at ${due} min`);
  }
  assert.equal(rows(file).length, 1);
  releaseFile(file, 'Use a new line.', 'account-manager');
  const before = asked;
  await look(at + 2880);
  assert.equal(asked, before, 'no seat is asked after the ruling');
});

test('a seat that fails is asked three times more, then no more',
  async () => {
    const file = order();
    let asked = 0;
    const fails = () => {
      asked += 1;
      throw new Error('the run crashed');
    };
    await run(file, fails);
    for (const minutes of [11, 61, 361, 1500, 3000]) {
      later(file, minutes);
      await clockHandOvers(file, 'J-1', { ask: asks(fails) });
    }
    assert.equal(asked, 8);
    assert.equal(rows(file).length, 1);
  });

test('after the fourth asking the row is told again each day, way out on it',
  async () => {
    const file = order();
    await run(file, () => '');
    for (const minutes of [11, 61, 361]) {
      later(file, minutes);
      await clockHandOvers(file, 'J-1', { ask: asks(() => '') });
    }
    const told = () => rows(file)[0].handUp ?? 0;
    assert.equal(told(), 0);
    for (const day of [1, 2]) {
      later(file, 24 * 60);
      await clockHandOvers(file, 'J-1', { ask: asks(() => '') });
      assert.equal(told(), day);
    }
    assert.equal(rows(file).length, 1);
    assert.match(rows(file)[0].why, /Way out/);
  });
