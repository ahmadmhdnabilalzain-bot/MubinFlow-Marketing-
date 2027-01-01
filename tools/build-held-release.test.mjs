// A build comparison held for a missing confirmation: after a release, or
// a run that died as it was asked, the same step asks that alone. The yes
// lets the same build on: nothing is built again, and no held row stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { onFile, shown } from './lib/words-testkit.mjs';
import { buildTalks } from './lib/build-talk.mjs';
import { buildRecordOf, fileSha } from './lib/build-folder.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled, lifting } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const heldRows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held');

/** An order whose build differs from its picture. `w.yes`: does the
 * director confirm the ruling; `w.stands`: what the manager rules. */
function world(stands) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'held-match-'));
  const image = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' },
      onFile(dir)], keptPreviews: [{ concept: 'c-1',
      image, sha256: fileSha(image) }] }));
  return { dir, file, stands, yes: false, asked: [] };
}

const answer = (w, q) => {
  if (q.step !== 'talk') {
    return JSON.stringify({ verdict: w.verdict ?? 'differs',
      note: 'the headline' });
  }
  if (lifting(q.task)) return lifting(q.task);
  if (q.task.includes('Having seen the changed build')) {
    w.seen = (w.seen ?? 0) + 1;
    if (w.judge === 'throws') throw new Error('the line is down');
    return w.judge === 'no' ? JSON.stringify({ settled: false,
      words: 'The headline is still small.' })
      : w.judge === 'yes' ? JSON.stringify({ settled: true,
        words: 'This now meets it.' }) : '';
  }
  if (q.task.includes('"stands"')) return ruled('My decision.', w.stands);
  if (!q.task.includes('this ruling')) return 'Understood.';
  if (w.yes === 'dies') throw new Error('the run stopped here');
  return w.yes ? had('I have it.')
    : JSON.stringify({ confirmed: false, words: 'Say it again.' });
};

/** A builder whose repair is a new build that is filed: with `spend` the
 * repairs are used up and the order is told it is held. */
function builder(w) {
  w.builds = 1;
  return async ({ differences } = {}) => {
    w.told = differences;
    (w.all ??= []).push(differences);
    w.builds += 1;
    const page = path.join(w.dir, 'build', 'index.html');
    if (w.same?.includes(w.builds - 1)) {
      return { records: [{ artifact: 'website-build', buildDir: 'build',
        finished: `r${w.builds}` }], doc: { envelope: { version: 1 },
        body: {} } };
    }
    put(page, w.blank
      ? `${fs.readFileSync(page, 'utf8')}\u200b`
      : `<h1>${w.builds}</h1>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.builds}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
}
const flow = { main: async ([, file, rec]) => {
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o,
    records: [...o.records, read(rec)] }));
} };

const run = (w) => buildMatchStep({ file: w.file, jobNumber: 'J1', flow,
  maker: w.maker ??= builder(w), deps: deps(w) });

const deps = (w) => ({ jobsRoot: w.dir, loop: config(false),
    ask: async (q) => {
      w.asked.push(q.step);
      return { model: 'claude-opus-5-6', costUsd: 0, text: answer(w, q) };
    },
    seen: shown,
    capture: (_from, to) => { put(to, 'shot'); } });

const release = async (w) => {
  for (const r of heldRows(w)) {
    await releaseRow(w.file, r.order,
      { matter: r.matter, words: 'Ask again.', by: 'account-manager' });
  }
};

test('released, the yes lets the same build on', async () => {
  const w = world(true);
  assert.equal((await run(w)).ok, false);
  assert.equal(heldRows(w).length, 1);
  assert.ok(read(w.file).buildMatchTold, 'the order was told it is held');
  const builds = w.builds;
  await release(w);
  w.yes = true;
  w.asked = [];
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.ok(w.asked.length && w.asked.every((s) => s === 'talk'),
    `only the talk is asked: ${w.asked}`);
  assert.equal(w.builds, builds, 'nothing is built again');
  assert.deepEqual(heldRows(w), []);
  // a passed build is never opened again: a second and a third run
  const talks = read(w.file).talks.length;
  for (const nth of ['second', 'third']) {
    w.asked = [];
    assert.equal((await run(w)).ok, true, `${nth} run`);
    assert.deepEqual(w.asked, [], `${nth} run calls nobody`);
    assert.deepEqual(heldRows(w), [], `${nth} run leaves no row`);
  }
  assert.equal(read(w.file).talks.length, talks);
});

test('a talk left open on a held build lets it on once ruled', async () => {
  const w = world(true);
  await run(w);
  await release(w);
  w.yes = true;
  await run(w);
  // as an earlier run could leave it: a fresh talk over the passed build
  await buildTalks({ file: w.file, jobNumber: 'J1', deps: deps(w) },
    'build-match', { record: buildRecordOf(read(w.file)).stamp,
      holds: 'the headline', blame: { 'web-developer': 'the headline' } });
  assert.ok(read(w.file).talks.some((t) => t.state !== 'confirmed'));
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(heldRows(w), []);
});

test('a changed build is judged anew', async () => {
  const w = world(true);
  await run(w);
  await release(w);
  w.yes = true;
  await run(w);
  await w.maker();
  const o = read(w.file);
  fs.writeFileSync(w.file, JSON.stringify({ ...o, records: [...o.records,
    { artifact: 'website-build', buildDir: 'build', finished: 'new' }] }));
  w.asked = [];
  await run(w);
  assert.ok(w.asked.length, 'the new build is compared');
});

test('released and still no yes: held, one row', async () => {
  const w = world(true);
  await run(w);
  await release(w);
  w.asked = [];
  assert.equal((await run(w)).ok, false);
  assert.ok(w.asked.length, 'the side is asked again');
  assert.equal(heldRows(w).length, 1);
});

/** Held on a ruling against the build, then released with the yes. */
async function against() {
  const w = world(false);
  await run(w);
  await release(w);
  w.yes = true;
  return w;
}

test('released, a ruling against goes to the builder', async () => {
  const w = await against();
  const builds = w.builds;
  w.verdict = 'match';
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.equal(w.builds, builds + 1, 'one new build meets it');
  assert.match(w.told, /The ruling, which you follow: My decision\./);
  assert.deepEqual(heldRows(w), []);
  w.asked = [];
  assert.equal((await run(w)).ok, true);
  assert.deepEqual([w.asked, w.builds], [[], builds + 1]);
});

test('the words of a release reach the builder whole, on a confirmed '
  + 'ruling too', async () => {
  const w = world(false);
  w.yes = true;
  await run(w);
  const states = read(w.file).talks.map((t) => t.state);
  assert.ok(states.length && states.every((s) => s === 'confirmed'));
  await release(w);
  w.verdict = 'match';
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.match(w.told, /My decision\./);
  assert.match(w.told, /account-manager, releasing the hold: Ask again\./);
});

/** Three more ticks: what was bought and how many rows stand. */
async function ticks(w) {
  for (let i = 0; i < 3; i += 1) await run(w);
  return [w.builds, heldRows(w).length];
}

test('released without a yes: nothing is built, over three ticks',
  async () => {
    const w = world(false);
    await run(w);
    const builds = w.builds;
    await release(w);
    assert.deepEqual(await ticks(w), [builds, 1]);
    assert.ok(read(w.file).buildMatchTold, 'the order stays told');
  });

for (const judge of ['silent', 'yes']) {
  test(`one build, and a judge who is ${judge} buys no second`, async () => {
    const w = await against();
    const builds = w.builds;
    w.judge = judge;
    assert.deepEqual(await ticks(w), [builds + 1, 1]);
  });
}

test('the judge says no: a second build with every word, then one row',
  async () => {
    const w = await against();
    const builds = w.builds;
    w.judge = 'no';
    w.all = [];
    assert.deepEqual(await ticks(w), [builds + 2, 1]);
    for (const said of w.all) {
      assert.match(said, /My decision\./);
      assert.match(said, /releasing the hold: Ask again\./);
    }
    assert.doesNotMatch(w.all[0], /still small/);
    assert.match(w.all[1], /The headline is still small\./);
    w.asked = [];
    await run(w);
    assert.deepEqual(w.asked, []);
  });

test('a build that looks the same is no new work', async () => {
  const w = world(false);
  w.yes = true;
  await run(w);
  await release(w);
  // the builder's work differs in bytes alone, and the comparison passes it
  const builds = w.builds;
  Object.assign(w, { blank: true, verdict: 'match', judge: 'no' });
  assert.equal((await run(w)).ok, false);
  assert.deepEqual([w.builds, heldRows(w).length], [builds + 1, 1]);
});

test('held and not released, nothing is built', async () => {
  const w = world(false);
  w.yes = true;
  await run(w);
  const builds = w.builds;
  w.asked = [];
  await run(w);
  await run(w);
  assert.deepEqual([w.asked, w.builds], [[], builds]);
  assert.equal(heldRows(w).length, 1);
});

test('a run that died as it was asked goes on, on the yes', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const w = world(true);
  w.yes = 'dies';
  await assert.rejects(run(w).then((r) => {
    if (!r.ok) throw new Error(r.message);
  }), /stopped here/);
  w.yes = true;
  w.asked = [];
  // the lost call is on file: its seat is asked again at its time
  t.mock.timers.tick(11 * 60_000);
  const got = await run(w);
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(heldRows(w), []);
});

test('an order with no website build is not due', async () => {
  const w = world(true);
  fs.writeFileSync(w.file, JSON.stringify({ ...read(w.file), records: [] }));
  const got = await run(w);
  assert.deepEqual([got.ok, got.note], [true, 'build-match: not due']);
  assert.deepEqual(w.asked, []);
});

/** The clock `minutes` on. */
const later = (t, minutes) => t.mock.timers.setTime(Date.now()
  + minutes * 60_000);
const clocked = (t) => t.mock.timers.enable({ apis: ['Date'],
  now: Date.now() });
const marks = (w) => read(w.file).buildMatchTries
  .filter((x) => x.kind === 'round' || x.kind === 'release').length;

for (const stands of [true, false]) {
  for (const minutes of [10, 60, 360]) {
    // where the build does not stand, the confirmed ruling buys its build
    test(`a late yes after ${minutes} min is no release (stands ${stands})`,
      async (t) => {
        clocked(t);
        const w = world(stands);
        await run(w);
        const builds = w.builds;
        later(t, minutes);
        w.yes = true;
        for (let i = 0; i < 3; i += 1) await run(w);
        assert.deepEqual([w.builds, marks(w), heldRows(w).length],
          [builds + (stands ? 0 : 1), 0, stands ? 0 : 1]);
      });
    test(`released, the yes ${minutes} min late (stands ${stands})`,
      async (t) => {
        clocked(t);
        const w = world(stands);
        await run(w);
        const builds = w.builds;
        await release(w);
        await run(w);
        assert.equal(w.builds, builds, 'nothing before the yes');
        later(t, minutes);
        w.yes = true;
        for (let i = 0; i < 3; i += 1) await run(w);
        assert.equal(w.builds, builds + (stands ? 0 : 1));
      });
  }
}

/** A repair that built the same page is ruled on while a repair is left. */
async function ruledEarly(judge) {
  const w = world(false);
  w.same = [1];
  w.judge = judge;
  const first = await run(w);
  assert.equal(first.ok, false);
  return w;
}

for (const [judge, more] of [['silent', 1], ['no', 2]]) {
  test(`no build on an unconfirmed ruling; then ${more} (judge ${judge})`,
    async (t) => {
      clocked(t);
      const w = await ruledEarly(judge);
      assert.equal(w.builds, 2, 'only the repair before the ruling');
      later(t, 60);
      w.yes = true;
      for (let i = 0; i < 4; i += 1) await run(w);
      assert.deepEqual([w.builds, marks(w), heldRows(w).length],
        [2 + more, 0, 1]);
      for (const said of w.all.slice(1)) assert.match(said, /My decision/);
    });
}

// 2+1+1: two repairs, one build on the confirmed ruling though both are
// spent, a second only on the ruler's own no having seen it, then held
for (const [judge, more] of [['silent', 1], ['yes', 1], ['no', 2]]) {
  test(`two repairs, then ${more} ruled, then held (judge ${judge})`,
    async (t) => {
      clocked(t);
      const w = world(false);
      Object.assign(w, { yes: true, judge });
      for (let i = 0; i < 6; i += 1) await run(w);
      // the first build, the two repairs and the ruled ones
      assert.deepEqual([w.builds, heldRows(w).length], [3 + more, 1]);
      assert.deepEqual(w.all.map((x) => /My decision/.test(x)),
        [false, false, ...Array(more).fill(true)]);
    });
}

test('a ruler who cannot be asked: counted, waited for, then told',
  async (t) => {
    clocked(t);
    const w = await against();
    const builds = w.builds;
    w.judge = 'throws';
    w.seen = 0;
    const asks = [];
    for (const minutes of [0, 1, 10, 1, 50, 1]) {
      later(t, minutes);
      assert.equal((await run(w)).ok, false);
      asks.push([w.seen, heldRows(w).length]);
    }
    assert.deepEqual(asks, [[1, 0], [1, 0], [2, 0], [2, 0], [3, 1], [3, 1]]);
    assert.equal(w.builds, builds + 1, 'nothing more is bought');
    w.judge = 'no';
    later(t, 360);
    await run(w);
    assert.equal(w.builds, builds + 2, 'taken up again');
  });
