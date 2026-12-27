// Only the seat's own mark is silence (lib/seat-silence.mjs): any other
// throw is a failure, the caller's to count. And a release by the clock
// works in a job folder that keeps no order file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { clearly } from './lib/approval-asks.mjs';
import { openRows } from './lib/held-rows.mjs';
import { answered, command } from './lib/paid-answers.mjs';
import { accountFault, heardFrom, isSilence, noAnswer }
  from './lib/seat-silence.mjs';
import { askJudge, clockDue } from './lib/silent-judge.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { withUsage } from './lib/usage.mjs';

function order() {
  const file = path.join(tempDir('silent-judge-'), 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'INT-s',
    approvals: [] }));
  return file;
}
const ask = (file, fault) => askJudge({ file, job: 'INT-s', matter: 'm:s',
  seat: 'web-developer', what: 'website-build' }, async () => {
  throw fault;
});

test('a marked silence is kept on one row the clock asks again',
  async () => {
    const file = order();
    assert.ok((await ask(file, noAnswer('nothing came'))).silent);
    const [row] = openRows(file, 'INT-s');
    assert.deepEqual([row.clock, row.open], [true, true]);
  });

for (const fault of [new TypeError('x is not a function'),
  new Error('refused'), Object.assign(new Error('gone'), { held: {} }),
  new Error('gave no words of its own')]) {
  test(`${fault.message}: no silence, thrown, no row`, async () => {
    const file = order();
    await assert.rejects(ask(file, fault), (e) => e === fault);
    assert.deepEqual(openRows(file, 'INT-s'), []);
  });
}

/** Each form a silence arrives in, made where it is made. */
const ran = async (run) => run().then(() => assert.fail('no throw'),
  (e) => e);
const sdk = (messages) => ran(async () => {
  for await (const _ of heardFrom((async function* q() {
    yield* messages;
  })(), new AbortController()));
});
const FORMS = {
  'no answer mark': () => noAnswer('claude exited 1'),
  'an empty answer': () => sdk([{ type: 'result', subtype: 'success',
    result: '' }]),
  'no words of its own': () => ran(() => clearly({ ask: async () => ({
    reasons: [] }) }, { seat: 'account-manager' }, () => false)),
  'one wrapped': () => new Error('compare failed',
    { cause: noAnswer('gone') }),
  'the paid door, after two silent asks': async () => {
    const dir = tempDir('silent-door-');
    const run = () => command(() => withUsage({ job: 'INT-s',
      step: 'review', role: 'creative-director', service: 'website',
      root: dir }, () => answered({ model: 'm', task: 't' }, () => {
      throw noAnswer('nothing came');
    }, () => true)));
    await ran(run);
    await ran(run);
    const e = await ran(run);
    assert.ok(e.held, 'the third is held');
    return e;
  },
};

for (const [form, made] of Object.entries(FORMS)) {
  test(`${form}: silence, no try, never more than one row`, async () => {
    const file = order();
    const e = await made();
    assert.equal(isSilence(e), true, e.message);
    if (e.held) await assert.rejects(ask(file, e), (x) => x === e);
    else assert.ok((await ask(file, e)).silent);
    assert.equal(openRows(file, 'INT-s').length, e.held ? 0 : 1);
  });
}

/** A silence, then refusals, each asked when the order's clock says. */
async function refusedAfter(file, times) {
  await ask(file, noAnswer('nothing came'));
  for (let i = 0; i < times; i += 1) {
    clockDue(file, 'm:s');
    await assert.rejects(ask(file, new Error('prompt is too long')));
  }
  return openRows(file, 'INT-s');
}

test('a refusal after a silence leaves the piece its one open row',
  async () => {
    const rows = await refusedAfter(order(), 1);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].clock, true, 'two more tries are the clock\'s');
  });

test('the third refusal leaves the row to a person, who asks again',
  async () => {
    const file = order();
    const rows = await refusedAfter(file, 3);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].clock, undefined, 'no clock asks a refusal');
    let asked = 0;
    const count = () => askJudge({ file, job: 'INT-s', matter: 'm:s',
      seat: 'web-developer', what: 'website-build' }, async () => {
      asked += 1;
      return 'made';
    });
    assert.ok((await count()).silent);
    assert.equal(asked, 0, 'nothing is asked while a person holds it');
    await releaseRow(file, 'INT-s', { matter: 'm:s', words: 'Go on.',
      by: 'account-manager' });
    assert.deepEqual(await count(), { got: 'made' });
    assert.deepEqual(openRows(file, 'INT-s'), []);
  });

test('a refusal the maker returns after a silence keeps the one row',
  async () => {
    const file = order();
    await ask(file, noAnswer('nothing came'));
    clockDue(file, 'm:s');
    const no = { ok: false, code: 'failed',
      message: 'the picture was refused' };
    const q = { file, job: 'INT-s', matter: 'm:s', seat: 'web-developer',
      what: 'website-build' };
    assert.deepEqual(await askJudge(q, async () => no), { got: no });
    const rows = openRows(file, 'INT-s');
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, /the picture was refused/);
    assert.equal(rows[0].clock, true);
  });

test('a refused key takes the row, so the job runner tells the team',
  async () => {
    const file = order();
    await ask(file, noAnswer('nothing came'));
    clockDue(file, 'm:s');
    await assert.rejects(ask(file, accountFault('401')));
    assert.deepEqual(openRows(file, 'INT-s'), []);
  });

test('the clock releases in a folder with no order file', async () => {
  const file = path.join(tempDir('silent-none-'), 'order.json');
  clockDue(file, 'm:s');
  await releaseRow(file, 'INT-n', { matter: 'm:s', words: '', by: 'clock',
    clock: true });
  assert.equal(fs.existsSync(file), false, 'no order file was made');
});

test('the clock releases over an order file that cannot be read', () => {
  const file = order();
  fs.writeFileSync(file, '{ half');
  clockDue(file, 'm:s');
  assert.equal(fs.readFileSync(file, 'utf8'), '{ half');
});
