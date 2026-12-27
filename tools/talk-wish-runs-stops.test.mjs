// The wish check through the real job run (wish-runs-kit.mjs).
import assert from 'node:assert/strict';
import test from 'node:test';
import { act, commentPorts, JOB, KEPT, world } from './lib/wish-runs-kit.mjs';

const open = (a) => a.closedAt === undefined;
const FREE = ['Yes, fine.', 'Stop this one now.', 'Do not stop, send it.',
  'no need to stop, send it', 'never send this', 'hold it, do not put it up',
  'أوقِف النشر', 'وأوقف النشر', 'لا تنشرها', 'لا توقف النشر'];

test('free words decide nothing: filed, the row open, nothing out',
  async () => {
    const x = await world(() => ({ text: '{}' }), 'senior');
    await x.day(0, 30);
    const [alarm] = await x.alarms();
    const calls = x.calls.p1;
    for (const [n, words] of FREE.entries()) {
      // noted on the open row, so not an answer
      assert.equal(await x.answer(alarm.subject, words), false, words);
      await x.run(31 + n);
    }
    assert.equal(x.calls.p1, calls);
    const [now, ...more] = await x.alarms();
    assert.deepEqual(more, []);
    assert.equal(now.answer, undefined);
    assert.equal(open(now), true);
    assert.deepEqual(now.noted.map((n) => n.words), FREE);
    assert.notEqual((await x.piece('p1'))?.check, 'passed');
    await x.day(60, 8 * 60);
    assert.ok(x.calls.p1 > calls, 'the clock goes on asking');
  });
test('an extra key is left alone', async () => {
  const { wishAnswer } = await import('./lib/wish-judge.mjs');
  assert.deepEqual(wishAnswer('{"broken":[],"kept":[1],"notes":"x"}', 1),
    []);
});

test('a silent judge at the make step: no picture is paid for that piece '
  + '(its design text is written before the check), then one', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make');
  await x.day(0, 8 * 60);
  assert.deepEqual([x.paid.p1, x.paid.p2], [0, 1]);
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  ready = true;
  await x.day(8 * 60 + 15, 20 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.deepEqual([x.paid.p1, x.paid.p2], [1, 1]);
  assert.deepEqual((await x.piece('p1')).files, ['p1.png']);
});

test('a kill between the judge\'s pass and the make gives one make',
  async () => {
    let ready = false;
    const life = { dead: false };
    const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make',
      life);
    await x.day(0, 60);
    ready = true;
    life.kill = 'p1';
    await x.day(75, 30 * 60, () => { life.dead = false; });
    assert.equal(life.kill, undefined, 'the make was reached and killed');
    assert.equal((await x.piece('p1'))?.check, 'passed');
    assert.equal(x.paid.p1, 1);
  });

const STOP = { do: 'stop' };
const GO = { do: 'go-on' };

test('a declared stop acts at once and can be taken back', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'senior');
  await x.day(0, 30);
  const [alarm] = await x.alarms();
  const calls = x.calls.p1;
  assert.equal(await x.answer(alarm.subject, '', STOP), true);
  ready = true;
  await x.day(45, 30 * 60);
  assert.equal(x.calls.p1, calls, 'no more asks');
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  assert.equal(x.rows().length, 1);
  assert.match(x.rows()[0].why, /stopped/i);
  assert.equal((await x.alarms()).filter(open).length, 0, 'closed');
  assert.equal((await x.piece('p2'))?.check, 'passed');
  assert.equal(await x.answer(alarm.subject, '', GO), true);
  await x.day(30 * 60 + 15, 60 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.deepEqual(x.rows(), []);
  assert.equal((await x.alarms()).filter(open).length, 0);
});

test('a stop while the make is under way: the picture kept, the piece '
  + 'stopped, one row', async () => {
  let ready = false;
  const life = { dead: false };
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make', life);
  await x.day(0, 60);
  const [alarm] = await x.alarms();
  ready = true;
  let said;
  life.during = async (id) => {
    if (id === 'p1' && said === undefined) {
      said = await x.answer(alarm.subject, '', STOP);
    }
  };
  await x.day(75, 30 * 60);
  assert.equal(said, true);
  assert.equal(x.paid.p1, 1);
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  assert.equal(x.rows().length, 1);
});

test('the alarm of a piece that then passed closes by itself', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'senior');
  await x.day(0, 60);
  ready = true;
  await x.day(75, 3 * 24 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.equal((await x.alarms()).filter(open).length, 0);
});

/** A comment on p1 whose reading is what `reading.text` says. */
function sorter(x) {
  const got = { sorts: 0, text: '{}', revised: 0 };
  const cp = commentPorts({ records: x.records, base: x.jobs,
    jobsRoot: x.jobs, jobOf: () => JOB, model: 'm', now: x.clock,
    briefOf: async () => ({ business: 'B', sector: 'food',
      goals: ['sales'], tone: 'plain' }),
    ask: async () => { got.sorts += 1; return { text: got.text }; } });
  x.socialOrders.revise = async (c, o, p) => {
    try { await cp.sort(c, o, 'warmer', { caption: 'x' }); } catch (e) {
      if (e.unread !== 'comment-sort') throw e;
      return { held: [e.held] };
    }
    got.revised += 1;
    return p;
  };
  return got;
}

test('a held change stays open, is asked again by the clock under one '
  + 'row, and is made once it is read', async () => {
  const x = await world(() => ({ text: KEPT }), 'senior');
  const got = sorter(x);
  await x.run(0);
  await x.run(15);
  act(x.k, { kind: 'comment', piece: 'p1', text: 'warmer' });
  await x.day(30, 30 * 60);
  assert.ok(got.sorts > 3, `asked ${got.sorts}`);
  assert.equal(x.rows().filter((r) => r.matter.startsWith(
    'comment-sort/')).length, 1);
  assert.equal((await x.alarms()).length, 1);
  assert.equal((await x.piece('p1'))?.status, 'revising');
  got.text = '{"changes_piece":false,"idea_refused":false}';
  await x.day(30 * 60 + 15, 60 * 60);
  assert.equal(got.revised, 1);
  assert.deepEqual(x.rows(), []);
  assert.equal((await x.alarms()).filter((a) => !a.closedAt).length, 0);
});

test('a stop between the judge\'s pass and the make: nothing is paid',
  async () => {
    let ready = false;
    let said;
    let x;
    x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make', {
      judged: async () => {
        if (ready && said === undefined) {
          const [alarm] = await x.alarms();
          said = await x.answer(alarm.subject, '', { do: 'stop' });
        }
      } });
    await x.day(0, 60);
    ready = true;
    await x.day(75, 30 * 60);
    assert.equal(said, true);
    assert.equal(x.paid.p1, 0);
    assert.notEqual((await x.piece('p1'))?.check, 'passed');
    assert.equal(x.rows().length, 1);
    assert.match(x.rows()[0].why, /go-on/);
  });

// "go on" while the judge stays silent settles nothing: the one row comes
// back, quoting it, and is never a second row
for (const road of ['make', 'senior']) {
  test(`${road} road: go on that settles nothing reopens the one row`,
    async () => {
      const x = await world(() => ({ text: '{}' }), road);
      await x.day(0, 30);
      const [alarm] = await x.alarms();
      for (const day of [1, 3]) {
        assert.equal(await x.answer(alarm.subject, 'go on with it',
          { do: 'go-on' }), true);
        await x.day(day * 24 * 60, day * 24 * 60 + 8 * 60);
        const [now, ...more] = await x.alarms();
        assert.deepEqual(more, []);
        assert.equal(now.subject, alarm.subject);
        assert.equal(now.answer, undefined, 'open again');
        assert.equal(open(now), true);
        // the row says how often it was answered to no end
        assert.match(now.figures, day === 1
          ? /Answered before: "go on with it"/
          : /Answered 2 times, last: "go on with it"/);
        assert.ok(now.history.some((h) => h.answer), 'the answer is kept');
        assert.equal(now.answerBy, alarm.answerBy, 'its deadline stands');
        assert.equal(now.escalatedAt, undefined, 'it can be sent up again');
      }
    });
}

test('comment sorting: go on that settles nothing reopens the one row',
  async () => {
    const x = await world(() => ({ text: KEPT }), 'senior');
    sorter(x);
    await x.run(0);
    await x.run(15);
    act(x.k, { kind: 'comment', piece: 'p1', text: 'warmer' });
    await x.day(30, 90);
    const [alarm] = await x.alarms();
    assert.equal(await x.answer(alarm.subject, 'go on with it',
      { do: 'go-on' }), true);
    await x.day(24 * 60, 32 * 60);
    const [now, ...more] = await x.alarms();
    assert.deepEqual(more, []);
    assert.equal(now.subject, alarm.subject);
    assert.equal(open(now), true);
    assert.equal(now.answer, undefined);
    assert.match(now.figures, /Answered before: "go on with it"/);
  });
