// The comparison with the approved picture as the runner's own step
// (LEDGER 4qh, 4lc): it matches, repairs named differences a bounded
// number of times, tells once, and waits where a person or a hold must.
import { noAnswer } from './lib/seat-silence.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config } from './lib/gen-loop-testkit.mjs';
import { buildMatchStep, REPAIRS } from './lib/build-match-step.mjs';
import { lockRun, unlockRun } from './lib/run-lock.mjs';
import { matchDue } from './lib/build-match.mjs';
import { buildOf } from './lib/build-folder.mjs';
import { launchDue } from './lib/site-launch-due.mjs';
import { stateOf } from './lib/website-state.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { builder, capture, page, put, read, run, seat, TIGHTER, world }
  from './lib/build-match-testkit.mjs';

test('a matching build passes and the order moves on to approval',
  async () => {
    const w = world();
    const asked = [];
    const r = await run(w, { ask: seat(['match'], asked) });
    assert.deepEqual(r, { ok: true });
    assert.equal(asked.length, 1);
    assert.equal(read(w.file).buildMatch[0].verdict, 'match');
    assert.equal((await run(w, { ask: seat(['match'], asked) })).note,
      'build-match: not due');
    assert.equal(asked.length, 1);
  });

test('a named difference goes back to the builder, then matches',
  async () => {
    const w = world();
    const told = [];
    const r = await run(w, { ask: seat(['differs', 'match']) },
      builder(w, told));
    assert.equal(r.ok, true);
    assert.equal(r.rebuilt, true);
    assert.equal(r.doc.envelope.version, 2);
    assert.deepEqual(told, ['the headline differs']);
  });

test(`${REPAIRS} repairs and the ruled build, then it tells once`, async () => {
  const w = world();
  const [asked, told] = [[], []];
  const deps = { ask: seat(['differs'], asked) };
  const r = await run(w, deps, builder(w, told));
  assert.equal(r.told, true);
  assert.match(r.message, /after 2 repairs: the headline differs/);
  assert.equal(told.length, REPAIRS + 1);
  const compared = () => asked.filter((q) => q.step === 'review').length;
  assert.equal(compared(), REPAIRS + 2);
  // three rounds without a match: the manager above rules, both have it
  const [talk] = read(w.file).talks;
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.filter((t) => t.kind === 'ruling').length, 1);
  // the ruling and both yeses, the ruled build compared, the manager's look
  assert.equal(asked.length, REPAIRS + 6);
  const again = await run(w, deps, builder(w, told));
  assert.equal(again.ok, false);
  assert.equal(asked.length, REPAIRS + 6);
  assert.equal(told.length, REPAIRS + 1);
});

test('waiting for another run\'s build is no repair try', async () => {
  const w = world();
  const lock = path.join(path.dirname(w.file), 'build.lock');
  assert.equal(lockRun(lock), true);
  const told = [];
  const r = await run(w, { ask: seat(['differs']) }, builder(w, told));
  unlockRun(lock);
  assert.equal(r.code, 'not-connected');
  assert.equal(told.length, 0);
  assert.deepEqual((read(w.file).buildMatchTries ?? [])
    .filter((t) => t.kind === 'repair'), []);
});

test('a refused repair leaves the last good build on disk', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, builder(w, [], true));
  assert.equal(r.ok, false);
  assert.equal(fs.readFileSync(path.join(w.dir, 'build', 'index.html'),
    'utf8'), page(1));
});

test('the owner\'s own site waits for the owner (4xe, 4xj)', async () => {
  const asked = [];
  const r = await run(world({ judgeBy: 'owner' }),
    { ask: seat(['match'], asked) });
  assert.equal(r.code, 'not-connected');
  assert.match(r.message, /--by <owner> --verdict match\|differs/);
  assert.equal(asked.length, 0);
});

test('a held review and a held judge each mean waiting, said in words',
  async () => {
    const asked = [];
    const r = await run(world(), { ask: seat(['match'], asked),
      loop: config(true) });
    assert.match(r.message, /review step is held/);
    const open = process.env.MF_JUDGING_HOLD_FILE;
    process.env.MF_JUDGING_HOLD_FILE = put(path.join(os.tmpdir(),
      `held-${process.pid}.json`), '{"held":true}');
    try {
      const h = await run(world(), { ask: seat(['match'], asked) });
      assert.match(h.message, /judging is held by the owner/);
    } finally { process.env.MF_JUDGING_HOLD_FILE = open; }
    assert.equal(asked.length, 0);
    assert.match((await run(world(), {})).message, /no senior seat/);
  });

test('a comparison is due until the newest build matches (4lc)', () => {
  const { file } = world();
  const order = read(file);
  assert.equal(matchDue(order, file), true);
  const matched = [{ verdict: 'match', record: '1|build|a',
    build: buildOf(order, file) }];
  assert.equal(matchDue({ ...order, buildMatch: matched }, file), false);
  assert.equal(matchDue({ ...order, buildMatch: matched, records: [
    ...order.records, { ...order.records[0], finished: 'b' }] }, file),
  true);
  assert.throws(() => matchDue(order), /the order file is needed/);
});

test('a repair whose comparison then throws still reports the new build',
  async () => {
    const w = world();
    let n = 0;
    const first = seat(['differs']);
    const r = await run(w, { ask: async (q) => {
      n += 1;
      if (n > 1) throw noAnswer('seat down');
      return first(q);
    } });
    assert.equal(r.ok, false);
    assert.equal(r.rebuilt, true);
    assert.equal(r.doc.envelope.version, 2);
  });

test('a comparison answered unusably is paid three times, then told',
  async () => {
    const w = world();
    let paid = 0;
    const deps = { ask: async () => {
      paid += 1;
      return { text: 'no verdict here', costUsd: 0 };
    } };
    const all = [];
    for (let i = 0; i < 6; i += 1) all.push(await run(w, deps));
    assert.equal(paid, 3);
    assert.equal(all.at(-1).told, true);
    assert.match(all.at(-1).message, /could not be compared/);
  });

/** The judge silent for ten days, run by the clock each six hours; `done`:
 * a person marks the row done half way. */
async function silentTenDays(t, done) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-01') });
  const w = world();
  let silent = true;
  let paid = 0;
  const built = [];
  const match = seat(['match']);
  const deps = { ask: async (q) => {
    paid += 1;
    if (silent) throw noAnswer('seat down');
    return match(q);
  } };
  const step = () => run(w, deps, builder(w, built));
  const rows = () => openRows(w.file, 'J1');
  for (let h = 0; h < 240; h += 6) {
    assert.equal((await step()).ok, false);
    assert.equal(rows().length, 1, `one row at hour ${h}`);
    if (done && h === 120) {
      const asked = paid;
      await releaseRow(w.file, 'J1', { matter: rows()[0].matter,
        words: 'Done.', by: 'account-manager' });
      await step();
      assert.equal(paid, asked + 1, 'a done buys one real ask');
    }
    t.mock.timers.tick(6 * 3_600_000);
  }
  silent = false;
  assert.equal((await step()).ok, true, 'goes on once the judge answers');
  assert.deepEqual(rows(), [], 'the row closes');
  assert.equal(built.length, 0, 'no new build');
}

for (const done of [false, true]) {
  test(`a judge silent ten days, then back${done ? ', with a done' : ''}`,
    (t) => silentTenDays(t, done));
}

test('a silent judge is asked at 10 minutes, 1 hour, then every 6',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-01') });
    const w = world();
    let paid = 0;
    const deps = { ask: async () => {
      paid += 1;
      throw noAnswer('seat down');
    } };
    const at = async (min) => {
      t.mock.timers.setTime(Date.parse('2027-01-01') + min * 60_000);
      await run(w, deps);
      return paid;
    };
    assert.deepEqual([await at(0), await at(9), await at(10), await at(59),
      await at(60), await at(359), await at(360), await at(719),
      await at(720)], [1, 1, 2, 2, 3, 3, 4, 4, 5]);
  });

test('never connected: two repairs and two tries of the ruled build',
  async () => {
    const w = world();
    let paid = 0;
    const maker = async () => {
      paid += 1;
      return { ok: false, code: 'not-connected', message: 'no key' };
    };
    const b = { ...builder(w), maker };
    const all = [];
    for (let i = 0; i < 6; i += 1) {
      all.push(await run(w, { ask: seat(['differs']) }, b));
    }
    assert.equal(paid, REPAIRS + 2);
    assert.equal(all.at(-1).told, true);
  });

test('a waiting order names the build it waits on, to be told once',
  async () => {
    for (const [w, deps] of [[world({ judgeBy: 'owner' }),
      { ask: seat(['match']) }], [world(), {}],
    [world(), { ask: seat(['match']), loop: config(true) }]]) {
      assert.equal((await run(w, deps)).waits, '1|build|a');
    }
  });

test('the state names which build the comparison is of', () => {
  const { file } = world();
  const base = read(file);
  const at = (records) => stateOf({ ...base, records,
    signed: ['brief-confirm', 'website-build'], conceptPath: 'cards',
    cardPick: undefined }, file);
  assert.equal(at(base.records).step, 'build-match');
  assert.equal(at(base.records).round, 1);
  assert.equal(at([...base.records, { ...base.records[0],
    finished: 'b' }]).round, 2);
});

test('a repair that builds the same page stops unpaid: our own code',
  async () => {
    const w = world();
    const asked = [];
    const b = builder(w);
    const same = async (ctx) => {
      const made = await b.maker(ctx);
      put(path.join(w.dir, 'build', 'index.html'), page(1));
      return made;
    };
    const r = await run(w, { ask: seat(['differs'], asked) },
      { ...b, maker: same });
    // one comparison; then the manager rules and both sides confirm
    assert.equal(asked.filter((q) => q.step === 'review').length, 1);
    assert.equal(asked.length, 4);
    assert.equal(r.told, true);
    assert.equal(r.rebuilt, true);
    assert.match(r.message, /same page.*our own page code/);
  });

test('a ruling that the build stands counts for its bytes only', async () => {
  const w = world();
  const asked = [];
  const first = await run(w,
    { ask: seat(['differs'], asked, true, TIGHTER) });
  assert.equal(first.ok, true, first.message);
  put(path.join(w.dir, 'build', 'index.html'), page(99));
  const after = await run(w, { ask: seat(['differs'], asked, false) });
  assert.notEqual(after.ok, true, 'the old ruling lifts no other bytes');
});

test('"stands" does not lift other words than approved: one row',
  async () => {
    const w = world();
    const ask = seat(['differs'], [], true);
    assert.notEqual((await run(w, { ask })).ok, true);
    await run(w, { ask });
    const held = (read(w.file).approvals ?? [])
      .filter((r) => r.kind === 'held');
    assert.equal(held.length, 1, JSON.stringify(held));
  });

for (const how of ['match', 'stands']) {
  test(`after a ${how}: rewritten bytes are asked anew, the same are not`,
    async () => {
      const w = world();
      const asked = [];
      const verdict = how === 'match' ? 'match' : 'differs';
      const ask = seat([verdict], asked, true, TIGHTER);
      assert.equal((await run(w, { ask })).ok, true);
      const env = { MARKETING_SITE_STAGING_ACCOUNT_ID: 'ours' };
      const built = () => ({ ...read(w.file), signed: ['website-build'] });
      assert.equal(launchDue(built(), w.file, env), 'site-staging');
      const before = asked.length;
      assert.equal((await run(w, { ask })).note, 'build-match: not due');
      assert.equal(asked.length, before, 'the same bytes: nothing asked');
      put(path.join(w.dir, 'build', 'index.html'), page(99));
      assert.equal(stateOf(built(), w.file).step, 'build-match');
      assert.equal(launchDue(built(), w.file, env), null);
      const after = await run(w, { ask: seat(['differs'], asked, false) });
      assert.notEqual(after.note, 'build-match: not due');
      assert.ok(asked.length > before, 'the new bytes are asked about');
      assert.notEqual(after.ok, true);
    });
}

test('a ruled repair reaches the builder with the refused build\'s folder',
  async () => {
    const w = world();
    const given = [];
    const real = builder(w, []);
    await run(w, { ask: seat(['differs']) }, { ...real, maker: (ctx) => {
      if (ctx.refused !== undefined) given.push(ctx.refused);
      return real.maker(ctx);
    } });
    assert.ok(given.length, 'the ruled build was handed no refused page');
    for (const dir of given) {
      assert.equal(typeof dir, 'string', `handed ${dir}`);
      assert.ok(fs.statSync(dir).isDirectory());
    }
  });
