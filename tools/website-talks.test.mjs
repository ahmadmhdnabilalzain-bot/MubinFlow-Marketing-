// The talks of the website build (LEDGER 5df, 5dg): no matter between two
// agents ends without the asker's own words; none is dropped by code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { matchDue, buildMatchProblems } from './lib/build-match.mjs';
import { buildTalks, ranked } from './lib/build-talk.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { builder, page, read, run, seat, TIGHTER, world }
  from './lib/build-match-testkit.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';
import { had,ruled as stands } from './lib/had-testkit.mjs';

const POINT = { what: 'x', where: 'press', rule: 'way back' };
const talksOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir,
  PLAN_DOC), 'utf8')).record.talks;
const newConcept = (dir) => {
  const f = path.join(dir, 'concept.json');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8')
    .replace('Frames made for your face.', 'Frames made to be worn.'));
};

test('R4: a changed concept carries the open talk on, never drops it',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const { ctx, dir } = scratch(t);
    const stopped = deps({ review: () => ({ score: 60,
      adjustments: [POINT] }), adjust: () => { throw new Error('stop'); } });
    assert.equal((await interactionStep(ctx, stopped)).ok, false);
    const [open] = talksOf(dir);
    assert.equal(open.state, 'open');
    newConcept(dir);
    // the call that broke waits its time, whatever is new
    t.mock.timers.tick(11 * 60_000);
    const got = await interactionStep(ctx, deps());
    assert.equal(got.ok, true, `second run: ${got.message}`);
    const after = talksOf(dir);
    assert.equal(after[0].id, open.id);
    assert.equal(after[0].state, 'confirmed');
    assert.ok(after[0].turns.length > open.turns.length);
  });

test('R4: a new plan for a new concept gets its own talk', async (t) => {
  const { ctx, dir } = scratch(t);
  assert.equal((await interactionStep(ctx, deps())).ok, true);
  newConcept(dir);
  const d = deps();
  assert.equal((await interactionStep(ctx, d)).ok, true);
  const talks = talksOf(dir);
  assert.equal(talks.length, 2);
  assert.notEqual(talks[0].id, talks[1].id);
  assert.ok(d.calls.some((c) => c.name === 'review'));
});

test('R6: a new build is a fact on the talk, not words put in a mouth',
  async () => {
    const w = world();
    const r = await run(w, { ask: seat(['differs', 'match']) });
    assert.equal(r.ok, true, r.message);
    const [talk] = read(w.file).talks;
    assert.equal(talk.state, 'confirmed');
    const byMaker = talk.turns.filter((x) => x.by === 'web-developer');
    assert.deepEqual(byMaker.map((x) => x.kind), ['event', 'event']);
    assert.ok(byMaker.every((x) => /ready to compare/.test(x.text)));
  });

const ruled = (t) => t.state === 'confirmed'
  && t.turns.some((x) => x.kind === 'ruling');

test('R7: a refused repair ends in a ruling, not an open talk', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, builder(w, [], true));
  assert.equal(r.ok, false);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

/** A repair that puts up the page already shown. */
const samePage = (w) => {
  const b = builder(w);
  const inner = b.maker;
  b.maker = async (c) => {
    const made = await inner(c);
    fs.writeFileSync(path.join(w.dir, 'build', 'index.html'), page(1));
    return made;
  };
  return b;
};

for (const when of ['at once', 'later']) {
  test(`a "stands" given ${when} after a same-page repair lets the build go`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
      const w = world();
      const well = seat(['differs'], [], true, TIGHTER);
      let unread = when === 'later';
      // later: the manager's first answer cannot be read, the next rules
      const ask = async (q) => {
        if (!unread || !q.task?.includes('"stands"')) return well(q);
        unread = false;
        return { model: 'claude-opus-5-6', costUsd: 0, text: 'Not now.' };
      };
      const b = samePage(w);
      let got = await run(w, { ask }, b);
      if (when === 'later') {
        assert.equal(got.ok, false);
        t.mock.timers.tick(11 * 60_000);
        got = await run(w, { ask }, b);
      }
      assert.equal(got.ok, true, got.message);
      // the client approves the version the repair filed: it may go out
      const o = read(w.file);
      const versions = o.records.filter((x) => x.artifact
        === 'website-build').length;
      assert.deepEqual(buildMatchProblems(o, versions, w.file)
        .filter((x) => x.startsWith('build match')), []);
      assert.deepEqual((o.approvals ?? []).filter((x) => x.kind === 'held'),
        []);
    });
}

test('R7: a repair that changes nothing ends in a ruling', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, samePage(w));
  assert.match(r.message, /built the same page/);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

test('g: with no repair left the talk goes to the manager', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, { maker: null });
  assert.equal(r.ok, false);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

test('R16: a ruling lifts no differing headline: held with one row',
  async () => {
    const w = world();
    const r = await run(w, { ask: seat(['differs'], [], true) });
    assert.equal(r.ok, false);
    assert.equal(matchDue(read(w.file), w.file), true);
    const rows = read(w.file).approvals.filter((x) => x.kind === 'held');
    assert.equal(rows.length, 1, JSON.stringify(rows));
    assert.equal(rows[0].talk, rows[0].matter);
    assert.match(rows[0].why, /is ruled "stands", not lifted/);
    assert.match(rows[0].why, /a finding is defect/);
  });

test('R16: a ruling to stop keeps the build held', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs'], [], false) });
  assert.equal(r.ok, false);
  assert.match(r.message, /after 2 repairs/);
  assert.equal(matchDue(read(w.file), w.file), true);
  // nothing after it: no approval, so no payment for it, and no more calls
  assert.match(buildMatchProblems(read(w.file), 3, w.file).join(),
    /differs from the approved/);
  const asked = [];
  const next = await run(w, { ask: seat(['match'], asked) });
  assert.equal(next.ok, false);
  assert.equal(asked.length, 0);
});

test('R17: a weakness of the concept is a talk with its signer',
  async () => {
    const w = world();
    const asked = [];
    const ctx = { file: w.file, jobNumber: 'J1', deps: { jobsRoot: w.dir,
      ask: async (q) => {
        asked.push(q.task);
        return { costUsd: 0, text:
          '{"settled":false,"words":"The idea is thin."}' };
      } } };
    await buildTalks(ctx, 'bar-compare', ranked({ record: 'a', weaker: true,
      returns: [{ seat: 'creative-director', why: 'no idea shows' }] }));
    const talk = read(w.file).talks.find((t) => t.to === 'creative-director');
    assert.equal(talk?.asker, 'managing-director');
    assert.ok(talk.turns.some((x) => x.text === 'The idea is thin.'));
    assert.match(asked.find((t) => t.startsWith('You signed')),
      /no idea shows/);
  });
