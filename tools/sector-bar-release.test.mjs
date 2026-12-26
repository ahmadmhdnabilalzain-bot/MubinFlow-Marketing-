// A site ruled against and held, then released by the account manager:
// the builder is given the ruling and the release's words whole, and builds
// again. Without a release nothing is built. Scripted seats.
import './lib/open-hold-for-tests.mjs';
import { STAND_IN } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { barCompareStep, BAR_REPAIRS } from './lib/sector-bar-step.mjs';
import { deps, judge, put, read, world }
  from './lib/sector-bar-step-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const flow = { main: async ([, file, rec]) => {
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o,
    records: [...o.records, read(rec)] }));
} };
const rows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held' && r.seat === 'web-developer');

/** A site held after its repairs and the ruled builds: `w.run(beaten)` is
 * one more step. */
async function heldSite(mute = false, word = undefined) {
  const w = world();
  Object.assign(w, { mute, judge: word });
  w.builds = 1;
  const maker = async ({ differences } = {}) => {
    w.told = differences;
    (w.all ??= []).push(differences);
    w.builds += 1;
    put(path.join(w.dir, 'build', 'index.html'),
      `<!doctype html><p>${w.builds}</p>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.builds}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
  w.asked = [];
  const seat = (beaten) => {
    const base = judge(beaten, [], w.asked);
    return async (q) => {
      const say = (text) => ({ model: 'claude-opus-5-6', costUsd: 0, text });
      if (q.step === 'talk' && q.task.includes('Having seen the changed')) {
        w.seen = (w.seen ?? 0) + 1;
        if (w.judge === 'throws') throw new Error('the line is down');
        return say(w.judge === 'no' ? JSON.stringify({ settled: false,
          words: 'The type is still small.' }) : '');
      }
      if (q.step === 'talk' && q.task.includes('this ruling') && w.mute) {
        return say(JSON.stringify({ confirmed: false, words: 'Again.' }));
      }
      return base(q);
    };
  };
  w.run = (beaten) => barCompareStep({ file: w.file, jobNumber: 'J1',
    maker, flow, deps: deps(w, seat(beaten)) });
  for (let i = 0; i <= BAR_REPAIRS + 2; i += 1) await w.run(0);
  assert.equal(rows(w).length, 1, 'held with one row');
  return w;
}

for (const [word, more] of [[undefined, 1], ['no', 2]]) {
  test(`two repairs, then ${more} ruled, then held (judge ${word})`,
    async () => {
      const w = await heldSite(false, word);
      // the first build, the two repairs and the ruled ones
      assert.equal(w.builds, 3 + more);
      assert.deepEqual(w.all.map((x) => /It goes back\./.test(x)),
        [false, false, ...Array(more).fill(true)]);
      await w.run(0);
      await w.run(0);
      assert.deepEqual([w.builds, rows(w).length], [3 + more, 1]);
    });
}

const release = async (w) => {
  for (const r of rows(w)) {
    await releaseRow(w.file, r.order, { matter: r.matter,
      words: 'Make the type larger.', by: 'account-manager' });
  }
};

test('held and not released, nothing is built', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await w.run(0);
  await w.run(0);
  assert.equal(w.builds, builds);
  assert.equal(rows(w).length, 1);
});

test('released, the builder gets the ruling and the words', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await release(w);
  await w.run(0);
  assert.equal(w.builds, builds + 1);
  assert.match(w.told, /It goes back\./);
  assert.match(w.told, /releasing the hold: Make the type larger\./);
  assert.deepEqual(rows(w), []);
});

const ticks = async (w) => {
  for (let i = 0; i < 5; i += 1) await w.run(0);
  return [w.builds, rows(w).length];
};

test('released without a yes: nothing is built', async () => {
  const w = await heldSite(true);
  const builds = w.builds;
  await release(w);
  assert.deepEqual(await ticks(w), [builds, 1]);
});

test('released, a silent judge buys no second build', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await release(w);
  assert.deepEqual(await ticks(w), [builds + 1, 1]);
});

test('the judge says no: a second build with every word, then one row',
  async () => {
    const w = await heldSite();
    const builds = w.builds;
    await release(w);
    w.judge = 'no';
    w.all = [];
    assert.deepEqual(await ticks(w), [builds + 2, 1]);
    for (const said of w.all) {
      assert.match(said, /It goes back\./);
      assert.match(said, /releasing the hold: Make the type larger\./);
    }
    assert.match(w.all[1], /The type is still small\./);
  });

const later = (t, minutes) => t.mock.timers.setTime(Date.now()
  + minutes * 60_000);
const clocked = (t) => t.mock.timers.enable({ apis: ['Date'],
  now: Date.now() });

for (const minutes of [10, 60, 360]) {
  // the confirmed ruling buys its one build; no release, no second
  test(`a late yes after ${minutes} min is no release`, async (t) => {
    clocked(t);
    const w = await heldSite(true);
    const builds = w.builds;
    later(t, minutes);
    w.mute = false;
    assert.deepEqual(await ticks(w), [builds + 1, 1]);
  });
  test(`released, the yes ${minutes} min late buys one build`,
    async (t) => {
      clocked(t);
      const w = await heldSite(true);
      const builds = w.builds;
      await release(w);
      await w.run(0);
      assert.equal(w.builds, builds, 'nothing before the yes');
      later(t, minutes);
      w.mute = false;
      assert.deepEqual(await ticks(w), [builds + 1, 1]);
    });
}

test('a ruler who cannot be asked: counted, waited for, then told',
  async (t) => {
    clocked(t);
    const w = await heldSite();
    const builds = w.builds;
    await release(w);
    Object.assign(w, { judge: 'throws', seen: 0 });
    await w.run(0);
    const asks = [];
    for (const minutes of [0, 1, 10, 1, 50, 1]) {
      later(t, minutes);
      await w.run(0);
      asks.push([w.seen ?? 0, (read(w.file).approvals ?? []).filter((r) =>
        r.matter.startsWith('bar-compare/web-developer/')).length]);
    }
    assert.deepEqual(asks, [[1, 0], [1, 0], [2, 0], [2, 0], [3, 1], [3, 1]]);
    assert.equal(w.builds, builds + 1, 'nothing more is bought');
    w.judge = 'no';
    later(t, 360);
    await w.run(0);
    assert.equal(w.builds, builds + 2, 'taken up again');
  });
