// The talks of the website build (LEDGER 5df, 5dg): no matter between two
// agents ends without the asker's own words; none is dropped by code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { entries } from './lib/interaction-index.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { read, run, seat, world }
  from './lib/build-match-testkit.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';

const list = entries();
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
    const { ctx, dir } = scratch(t);
    const stopped = deps(list, { review: () => ({ score: 60,
      adjustments: [POINT] }), adjust: () => { throw new Error('stop'); } });
    assert.equal((await interactionStep(ctx, stopped)).ok, false);
    const [open] = talksOf(dir);
    assert.equal(open.state, 'open');
    newConcept(dir);
    const got = await interactionStep(ctx, deps(list));
    assert.equal(got.ok, true, `second run: ${got.message}`);
    const after = talksOf(dir);
    assert.equal(after[0].id, open.id);
    assert.equal(after[0].state, 'confirmed');
    assert.ok(after[0].turns.length > open.turns.length);
  });

test('R4: a new plan for a new concept gets its own talk', async (t) => {
  const { ctx, dir } = scratch(t);
  assert.equal((await interactionStep(ctx, deps(list))).ok, true);
  newConcept(dir);
  const d = deps(list);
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
