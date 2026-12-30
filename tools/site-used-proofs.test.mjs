// The producer's say on a code-built site document (4sm): it reads what
// goes out in its name beside the sources, the answer is bought once, a
// doubt goes to the source's maker and back, and silence or a fault in
// its own document holds the work.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const ASK = [`add to \`used\` your own sentence for ${AT}: what you took `
  + 'from it, or `wrong` true and what is wrong'];
const json = (v) => JSON.stringify(v);
const FINE = json({ [AT]: { words: 'It puts the menu first.', wrong: false },
  own: { wrong: false } });
const DOUBT = json({ [AT]: { words: 'It names no menu.', wrong: true },
  own: { wrong: false } });
const BUILT = { envelope: { builtFrom: [] },
  body: { aim: 'show the menu first' } };

const store = (long = 'the menu is hidden') => ({ list: async () => ({
  ok: true, records: [{ record: { body: { finding: long },
    envelope: { author: 'web-developer' } } }] }) });
const w = (long) => ({ client: 'c1', store: store(long) });

/** A context as the flow gives it, with an order that is written. */
const context = (seat) => {
  const ctx = { order: { jobNumber: 'J1', talks: [] }, saved: 0, seat,
    jobNumber: 'J-9',
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'used-')) };
  ctx.save = () => { ctx.saved += 1; };
  return ctx;
};
const run = (ctx, long) => usedRows(ctx, w(long), 'website-brief',
  'account-manager', ASK, BUILT);

/** Seats by step: the producer's say, the maker's answer, the rest. */
const seats = (log, verdicts) => async (s) => {
  log.push(s);
  if (s.step === 'used-website-brief') return DOUBT;
  if (s.step === 'used-answer') {
    return json({ wrong: false, words: 'The menu is on the page, top left.' });
  }
  if (s.step === 'used-read') return json(verdicts.shift()
    ?? { settled: false, words: 'Still no menu.' });
  if (s.step === 'used-rule') {
    return json({ stands: true, words: 'The menu is named in the brief.' });
  }
  return json({ confirmed: true, words: 'I have the ruling and follow it.' });
};

test('the producer sees what it built beside its sources', async () => {
  let task = '';
  await run(context(async (s) => { task = s.task; return FINE; }));
  assert.match(task, /show the menu first/);
  assert.match(task, /the menu is hidden/);
  assert.match(task, /"own"/);
});

// the delivery's hand-over step asks only those not on the order
test('the sentence is the hand-over on the order: not asked twice',
  async () => {
    const ctx = context(async () => FINE);
    await run(ctx);
    await run(ctx);
    assert.deepEqual(ctx.order.talks.map((t) => [t.id, t.state]),
      [['hand-over/assessment-website@1>account-manager', 'confirmed']]);
  });

// only true or false is an answer on whether a source is wrong
for (const wrong of ['true', 'yes', 1, undefined]) {
  test(`wrong given as ${wrong} is no answer: asked again, then held`,
    async () => {
      let asked = 0;
      const ctx = context(async () => {
        asked += 1;
        return json({ [AT]: { words: 'The price is wrong.', wrong },
          own: { wrong: false } });
      });
      assert.match((await run(ctx)).hold, /3 askings/);
      assert.equal(asked, 3);
      assert.deepEqual(ctx.order.talks, []);
    });
}

// a new document of the producer's own does not undo what was said
const later = (ctx) => usedRows({ ...ctx, seat: async () => FINE }, w(),
  'website-brief', 'account-manager', ASK, { ...BUILT, body: { aim: 2 } });

test('a source ruled against stays refused on a new document',
  async () => {
    const say = seats([], []);
    const ctx = context(async (s) => (s.step === 'used-rule'
      ? json({ stands: false, words: 'Correct the source first.' })
      : say(s)));
    assert.ok((await run(ctx)).hold);
    assert.match((await later(ctx)).hold, /Correct the source first/);
    // only a new version of the source opens the question again
    const next = AT.replace('@1', '@2');
    const got = await usedRows({ ...ctx, seat: async () => json({
      [next]: { words: 'The menu is named now.', wrong: false },
      own: { wrong: false } }) }, w(), 'website-brief', 'account-manager',
    [ASK[0].replace(AT, next)], BUILT);
    assert.equal(got.rows[0].ref.version, 2);
  });

test('a source its maker owns to be wrong stays refused likewise',
  async () => {
    const say = seats([], []);
    const ctx = context(async (s) => (s.step === 'used-answer'
      ? json({ wrong: true, words: 'You are right.' }) : say(s)));
    assert.ok((await run(ctx)).hold);
    assert.match((await later(ctx)).hold, /agrees it is wrong/);
  });

<<<<<<< HEAD
test('the row goes once the document is handed in', async () => {
  const ctx = context(async () => FINE);
  ctx.order.approvals = [{ kind: 'held', matter: 'used/website-brief' },
    { kind: 'held', matter: 'used/measurement-plan' }];
  assert.ok((await run(ctx)).rows);
  assert.deepEqual(ctx.order.approvals.map((r) => r.matter),
    ['used/measurement-plan']);
});

test('a long source reaches the seat whole; a very long one in numbered '
  + 'parts, nothing left out', async () => {
  const long = `${'x'.repeat(90_000)}END-OF-SOURCE`;
||||||| merged common ancestors
test('a source cut short says so in the task', async () => {
=======
test('a long source is shown to the colleague whole', async () => {
>>>>>>> origin/claude/w-fourth-join
  let task = '';
<<<<<<< HEAD
  await run(context(async (s) => { task = s.task; return FINE; }), long);
  assert.ok(task.includes(long));
  assert.doesNotMatch(task, /cut here|\[part /);
  const longer = `${'y'.repeat(150_000)}END-OF-SOURCE`;
  await run(context(async (s) => { task = s.task; return FINE; }), longer);
  assert.match(task, /\[part 1 of 2\]/);
  assert.match(task, /\[part 2 of 2\]/);
  const whole = task.replace(/\n?\[part \d of \d\]\n/g, '');
  assert.ok(whole.includes(longer));
||||||| merged common ancestors
  await run(context(async (s) => { task = s.task; return FINE; }),
    'x'.repeat(9000));
  assert.match(task, /cut here/);
=======
  await run(context(async (s) => { task = s.task; return FINE; }),
    'x'.repeat(9000));
  assert.ok(task.includes('x'.repeat(9000)));
  assert.doesNotMatch(task, /cut here/);
>>>>>>> origin/claude/w-fourth-join
});

test('a fault in its own document stops the hand-in', async () => {
  const ctx = context(async () => json({ [AT]: { words: 'Fine.', wrong: false },
    own: { wrong: true, words: 'It states a menu nobody found.' } }));
  const got = await run(ctx);
  assert.match(got.hold, /its own website-brief is wrong.*nobody found/);
  assert.equal(ctx.order.waits['website-brief'], got.hold);
  // said "for the Account Manager": the held row is on the order
  const rows = ctx.order.approvals.filter((r) => r.kind === 'held');
  assert.deepEqual(rows.map((r) => [r.matter, r.to]),
    [['used/website-brief', 'account-manager']]);
  assert.ok(rows[0].seat, 'who was asked is on the row');
  assert.ok(ctx.saved > 0);
});

test('a doubt is answered by the maker, confirmed, and goes on',
  async () => {
    const log = [];
    const ctx = context(seats(log, [{ settled: true,
      words: 'Top left will do.' }]));
    const got = await run(ctx);
    assert.deepEqual(got.rows.map((r) => [r.words, r.wrong]),
      [['Top left will do.', undefined]]);
    assert.deepEqual(log.map((s) => `${s.step}:${s.role}`),
      ['used-website-brief:account-manager', 'used-answer:web-developer',
        'used-read:account-manager']);
    assert.equal(ctx.order.talks[0].state, 'confirmed');
  });

test('no agreement after three rounds: the manager rules', async () => {
  const log = [];
  const ctx = context(seats(log, []));
  const got = await run(ctx);
  assert.ok(log.some((s) => s.step === 'used-rule'));
  assert.equal(ctx.order.talks[0].state, 'confirmed');
  assert.equal(got.rows[0].words, 'I have the ruling and follow it.');
  const paid = log.length;
  // a rerun finds the talk ended and the answer kept: nothing is bought
  await run(ctx);
  assert.equal(log.length, paid);
});

test('a ruling nobody confirms holds the hand-in', async () => {
  const say = seats([], []);
  const ctx = context(async (s) => (s.step === 'used-have'
    ? json({ confirmed: false, words: 'I cannot accept it.' }) : say(s)));
  const got = await run(ctx);
  assert.match(got.hold, /not confirmed/);
});

// words alone never close a doubt the maker owns to
test('the maker agrees it is wrong: the order holds, nothing bought twice',
  async () => {
    const log = [];
    const say = seats(log, [{ settled: true, words: 'Fine by me.' }]);
    const ctx = context(async (s) => (s.step === 'used-answer'
      ? (log.push(s), json({ wrong: true, words: 'You are right.' }))
      : say(s)));
    const got = await run(ctx);
    assert.match(got.hold, /web-developer agrees .*wrong.*You are right/);
    assert.notEqual(ctx.order.talks[0].state, 'confirmed');
    const paid = log.length;
    assert.match((await run(ctx)).hold, /agrees/);
    assert.equal(log.length, paid);
  });

test('the manager rules the source must be corrected: the order holds',
  async () => {
    const say = seats([], []);
    const ctx = context(async (s) => (s.step === 'used-rule'
      ? json({ stands: false, words: 'Correct the source first.' })
      : say(s)));
    assert.match((await run(ctx)).hold, /ruled .*Correct the source first/);
    const row = ctx.order.approvals.find((r) => r.kind === 'held');
    assert.ok(row.seat, 'who was asked is on the row');
    assert.doesNotMatch(row.why, /, [a-z]+-[a-z]+\);/);
    // the ruled talk ends confirmed, and still holds on every later run
    assert.match((await run(ctx)).hold, /ruled .*Correct the source first/);
  });

test('a maker that never answers in shape holds after three askings',
  async () => {
    let asked = 0;
    const say = seats([], []);
    const ctx = context(async (s) => (s.step === 'used-answer'
      ? (asked += 1, 'hm') : say(s)));
    assert.match((await run(ctx)).hold, /web-developer .*no readable answer/);
    await run(ctx);
    assert.equal(asked, 3);
  });

test('a wrong fact the client gave holds for the Account Manager',
  async () => {
    const at = 'client-brief@1';
    const ctx = context(async () => json({ [at]: { words: 'The phone is '
      + 'not theirs.', wrong: true }, own: { wrong: false } }));
    const got = await usedRows(ctx, w(), 'measurement-plan',
      'marketing-analyst', [ASK[0].replace(AT, at)], BUILT);
    assert.match(got.hold, /Account Manager.*phone is not theirs/);
    assert.equal(ctx.order.waits['measurement-plan'], got.hold);
    assert.equal(ctx.order.approvals.filter((r) => r.kind === 'held'
      && r.matter === 'used/measurement-plan').length, 1);
  });

test('silent or unreadable: three askings on record, then held',
  async () => {
    let calls = 0;
    const ctx = context(async () => { calls += 1; return '{"own": nope'; });
    const got = await run(ctx);
    assert.match(got.hold, /Account Manager.*no sentence.*3 askings/);
    await run(ctx);
    assert.equal(calls, 3);
  });

test('with no stand-in seat the call goes to the model seam', async () => {
  const seen = [];
  const ask = async (c) => { seen.push(c.channel); return { text: FINE }; };
  const ctx = { ...context(undefined), jobNumber: 'C-0001-J001',
    jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'used-')) };
  ctx.file = path.join(ctx.jobsRoot, 'order.json');
  fs.writeFileSync(ctx.file, '{"client":"c1","records":[]}\n');
  await run({ ...ctx, ask });
  assert.deepEqual(seen, ['hand-over']);
  // with no seam either it reaches the model, which a test run refuses
  await assert.rejects(run({ ...ctx, cacheDir: context().cacheDir }),
    (e) => !/is not a function/.test(e.message));
});

// a source that does not stand is refused to every user of that version
const other = (ctx) => usedRows({ ...ctx, seat: async () => FINE }, w(),
  'measurement-plan', 'marketing-analyst', ASK, BUILT);
const ENDS = {
  'its maker owns to be wrong': ['used-answer',
    json({ wrong: true, words: 'It is wrong.' }), /agrees it is wrong/],
  'a ruling refused': ['used-rule',
    json({ stands: false, words: 'Correct it.' }), /ruled .*Correct it/],
  'its maker never answered for': ['used-answer', 'hm',
    /no readable answer/],
};
for (const [name, [step, reply, why]] of Object.entries(ENDS)) {
  test(`a source ${name} is refused to another user too`, async () => {
    const say = seats([], []);
    const ctx = context(async (s) => (s.step === step ? reply : say(s)));
    assert.ok((await run(ctx)).hold);
    assert.match((await other(ctx)).hold, why);
    assert.equal(ctx.order.talks.length, 1);
  });
}
