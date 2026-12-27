// Talks kept in a step's own record (not in talks.json): a held or silent
// one files one row under its talk id and its job, and the row closes
// when the talk ends (LEDGER 5ef).
import 'tsx';
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { pageTalk } from './lib/read-back-talk.mjs';
import { copyReviewRoad, filmBarRoad, gateRoad, interactionRoad,
  pictureRoad, siteCopyRoad } from './lib/told-testkit.mjs';

/** A clock the test moves on by hours. */
function clock() {
  mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-26T00:00:00Z') });
  return { hours: (n) => mock.timers.tick(n * 3600_000),
    off: () => mock.timers.reset() };
}

/** One row for the Account Manager, naming the job; `own`: the road's. */
const oneRow = (road, own = false) => {
  const rows = road.rows();
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].order, road.job);
  assert.equal(rows[0].to, 'account-manager');
  if (!own) assert.equal(rows[0].talk, rows[0].matter);
};

/** Runs for 30 hours of the clock, each leaving exactly one row. */
async function held30(road, own) {
  const time = clock();
  for (const h of [0, 1, 5, 6, 6, 6, 6]) {
    time.hours(h);
    await road.run().catch((e) => assert.match(e.message,
      /not confirmed|held|Arabic/));
    oneRow(road, own);
  }
  return time;
}

/** A ruling lifts no Arabic the writer refused: the talk that ends by it
 * leaves the one row that names it. */
const staysHeld = async (road) => {
  const time = await held30(road);
  Object.assign(road.o, { silent: false, fine: true });
  for (let n = 0; n < 4; n += 1) {
    time.hours(48);
    await assert.rejects(road.run(), /not confirmed|not lifted/);
    oneRow(road);
  }
  await assert.rejects(road.run(), /is ruled "stands", not lifted/);
  time.off();
};

for (const where of ['order', 'folder']) {
  test(`Arabic gate, ${where}: a silent talk has one row, which stays when `
    + 'its ruling lifts nothing', () => staysHeld(gateRoad({ where,
    silent: true })));
}

test('site copy: a silent Arabic talk has one row under the job, which '
  + 'stays when its ruling lifts nothing', () => staysHeld(siteCopyRoad()));

test('film bar: a silent talk tells the Account Manager once', async () => {
  (await held30(filmBarRoad(), true)).off();
});

test('copy review: a silent talk has one row under the job', async () => {
  (await held30(copyReviewRoad())).off();
});

test('interaction step: a silent manager, one row under the job',
  async (t) => {
    (await held30(interactionRoad(t), true)).off();
  });

test('picture: a silent ruling files under the step\'s job, not the folder',
  async () => { (await held30(pictureRoad())).off(); });

test('read-back with no job number: one row, "job unknown"', async () => {
  const order = {};
  const ask = async (q) => {
    if (q.seat === 'quality-reviewer') {
      return { text: JSON.stringify({ summary: 'page', facts: { n: 1 } }) };
    }
    const said = q.system + q.task;
    if (said.includes('"stands"')) {
      return { text: JSON.stringify({ stands: false, words: 'Not that.' }) };
    }
    return { text: said.includes('"confirmed"') ? ''
      : '{"settled":false,"words":"Not it."}' };
  };
  const io = { seat: 'quality-reviewer', system: '', task: 'brief',
    rows: { on: order }, actions: ['client-message'], faults: () => [],
    key: 'k' };
  await pageTalk(io, { ask }, {}).catch(() => {});
  assert.equal(order.approvals?.length, 1, JSON.stringify(order));
  assert.equal(order.approvals[0].order, 'job unknown');
});
