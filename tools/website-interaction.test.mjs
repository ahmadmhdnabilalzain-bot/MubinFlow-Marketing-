// The live-3D interaction step: a free run on a scratch order with a
// stubbed model, and planted faults for each of its gates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { planFaults } from './lib/interaction-plan.mjs';
import { deps, planOf, scratch }
  from './lib/interaction-testkit.mjs';
import { openingFor, withPlanCost } from './lib/interaction-build.mjs';
import { interactionStep, needsInteraction, PLAN_DOC }
  from './lib/website-interaction.mjs';

const faults = (p, own = null) => planFaults(p, { own }).join('; ');

test('the whole step, free: each agent and its model',
  async (t) => {
  const { ctx, dir } = scratch(t);
  const d = deps();
  const got = await interactionStep(ctx, d);
  assert.equal(got.ok, true, got.message);
  assert.deepEqual(d.calls.map((c) => c.name),
    ['intent', 'plan', 'review']);
  assert.deepEqual(d.calls.map((c) => c.model.split('-')[1]),
    ['opus', 'opus', 'opus']);
  const rows = got.record.calls;
  const doc = JSON.parse(fs.readFileSync(path.join(dir, PLAN_DOC), 'utf8'));
  assert.equal(doc.status, 'final');
  const again = deps();
  assert.equal((await interactionStep(ctx, again)).ok, true);
  assert.equal(again.calls.length, 0, 'a final plan is not bought twice');
});

test('planted: under 90 is adjusted and scored again', async (t) => {
<<<<<<< HEAD
  const d = deps(list, { review: (calls) => ({ score: calls.filter((c) =>
    c.name === 'review').length > 1 ? 92 : 60, words: 'My verdict.',
  adjustments: [{ what: 'x',
||||||| merged common ancestors
  const d = deps(list, { review: (calls) => ({ score: calls.filter((c) =>
    c.name === 'review').length > 1 ? 92 : 60, adjustments: [{ what: 'x',
=======
  const d = deps({ review: (calls) => ({ score: calls.filter((c) =>
    c.name === 'review').length > 1 ? 92 : 60, adjustments: [{ what: 'x',
>>>>>>> origin/claude/w-fourth-join
    where: 'press', rule: 'way back' }] }) });
  assert.equal((await interactionStep(scratch(t).ctx, d)).ok, true);
  assert.deepEqual(d.calls.map((c) => c.name).slice(2),
    ['review', 'adjust', 'review']);
});

<<<<<<< HEAD
/** Never past 90 until `passAt` reviews; `changes` remakes the plan. */
const under = (changes, passAt = 99) => {
  const count = (calls, n) => calls.filter((c) => c.name === n).length;
  return deps(list, { review: (calls) => ({ score: count(calls, 'review')
    >= passAt ? 92 : 70, words: 'My verdict.',
  adjustments: [{ what: 'x', where: 'y',
    rule: 'z' }] }), adjust: (calls) => ({ ...planOf(), ...(changes
    ? { note: `take ${count(calls, 'adjust')}` } : {}) }) });
};
const RULED = ['review', 'adjust', 'review', 'adjust', 'review', 'rule',
  'have', 'have', 'adjust'];

test('planted: under 90 after the ruled rework: to our team', async (t) => {
  const d = under(true);
  const { ctx } = scratch(t);
  const got = await interactionStep(ctx, d);
||||||| merged common ancestors
test('planted: stays under 90: refused, to our team', async (t) => {
  const d = deps(list, { review: () => ({ score: 70, adjustments: [{ what: 'x',
    where: 'y', rule: 'z' }] }) });
  const got = await interactionStep(scratch(t).ctx, d);
=======
test('planted: stays under 90: refused, to our team', async (t) => {
  const d = deps({ review: () => ({ score: 70, adjustments: [{ what: 'x',
    where: 'y', rule: 'z' }] }) });
  const got = await interactionStep(scratch(t).ctx, d);
>>>>>>> origin/claude/w-fourth-join
  assert.equal(got.ok, false);
  assert.match(got.message, /stays under 90/);
<<<<<<< HEAD
  const rows = JSON.parse(fs.readFileSync(ctx.file)).approvals;
  assert.deepEqual(rows.map((r) => [r.kind, r.to]),
    [['held', 'account-manager']]);
  // the reviewer's no sends the free rework back; after two noes the
  // manager answers once more, one rework follows, and no more
  assert.deepEqual(d.calls.map((c) => c.name).slice(3), [...RULED,
    'review', 'adjust', 'review', 'rule', 'have', 'have', 'adjust',
    'review']);
});

test('planted: the ruled rework passes and the plan goes on', async (t) => {
  const got = await interactionStep(scratch(t).ctx, under(true, 4));
  assert.equal(got.ok, true, got.message);
  const [talk] = got.record.talks;
  assert.ok(talk.acted);
  const yes = talk.turns.findLast((x) => x.kind === 'confirm');
  assert.equal(yes.by, 'quality-reviewer');
  assert.match(yes.text, /"score":92/);
});

const heldRows = (ctx) => (JSON.parse(fs.readFileSync(ctx.file)).approvals
  ?? []).filter((r) => r.kind === 'held' && r.to === 'account-manager');

test('planted: a remake that fails on the ruling holds with a row',
  async (t) => {
    const count = (calls) => calls.filter((c) => c.name === 'adjust').length;
    const d = deps(list, { review: () => ({ score: 70, adjustments: [{
      what: 'x', where: 'y', rule: 'z' }] }), adjust: (calls) => {
      if (count(calls) > 2) throw new Error('interaction: the seat died');
      return { ...planOf(), note: `take ${count(calls)}` };
    } });
    const { ctx } = scratch(t);
    const got = await interactionStep(ctx, d);
    assert.equal(got.ok, false);
    assert.equal(heldRows(ctx).length, 1);
  });

test('planted: no new plan on the ruling is held, not acted', async (t) => {
  const d = under(false, 4);
  const { ctx } = scratch(t);
  const got = await interactionStep(ctx, d);
  assert.equal(heldRows(ctx).length, 1);
  assert.equal(got.ok, false);
  assert.match(got.message, /not acted on/);
  // both tries are used in this run
  assert.deepEqual(d.calls.map((c) => c.name).slice(3),
    [...RULED, 'adjust']);
||||||| merged common ancestors
  assert.deepEqual(d.calls.map((c) => c.name).slice(3), ['review', 'adjust',
    'review', 'adjust', 'review', 'rule', 'have', 'have']);
=======
  assert.deepEqual(d.calls.map((c) => c.name).slice(2), ['review', 'adjust',
    'review', 'adjust', 'review', 'rule', 'have', 'have']);
>>>>>>> origin/claude/w-fourth-join
});

test('planted: the owner\'s hold keeps the plan from being final',
  async (t) => {
    const got = await interactionStep(scratch(t).ctx, deps({}, true));
    assert.equal(got.ok, false);
    assert.match(got.message, /review held \(4ts\)/);
  });

test('planted: two ideas, unknown source, no way back, no pointer', () => {
  const p = planOf();
  assert.match(faults({ ...p, ideas: p.ideas.slice(0, 2) }),
    /fewer than three/);
  assert.match(faults({ ...p, behaviours: p.behaviours.filter((b) =>
    !['back', 'pointer'].includes(b.trigger)) }),
  /no behaviour for pointer; no behaviour for back/);
  assert.match(faults({ ...p, tool: { name: 'GSAP', why: 'it is smooth and '
    + 'quick to write' } }), /stay out/);
  assert.match(faults({ ...p, plan: { ...p.plan, lighter: '' } }),
    /plan.lighter is missing/);
  assert.equal(faults(p), '');
});

test('planted: a picture made by code, or with no source, is refused',
  () => {
    assert.match(faults(planOf({ materials: [] })), /no materials/);
    assert.match(faults(planOf({ materials: [{ what: 'sky', from: 'code' }] })),
      /from supplied/);
  });

const LIQUID = 'a liquid ground of light drifts behind the frame';

test('planted: a picture drawn by code is stopped by the reading',
  async (t) => {
    const made = planOf();
    made.plan.rest = LIQUID;
    assert.equal(faults(made), '', 'no word stops a plan by itself (5br)');
    const read = [];
<<<<<<< HEAD
    let take = 0;
    const d = deps(list, { plan: () => made,
      adjust: () => ({ ...made, note: `take ${take += 1}` }),
||||||| merged common ancestors
    const d = deps(list, { plan: () => made, adjust: () => made,
=======
    const d = deps({ plan: () => made, adjust: () => made,
>>>>>>> origin/claude/w-fourth-join
      review: () => ({ score: 40, adjustments: [{ what: 'code draws the '
        + 'ground', where: 'rest', rule: 'code never makes it' }] }) });
    const { ask } = d;
    d.ask = (c) => {
      if (c.task.startsWith('You did not write')) read.push(c.task);
      return ask(c);
    };
    const got = await interactionStep(scratch(t).ctx, d);
    assert.equal(got.ok, false);
    assert.match(got.message, /stays under 90/);
    assert.match(read[0], /words a script noticed[^]*"word":"liquid"/);
  });

test('planted: the client asked for their own idea and lost it', () => {
  const own = { text: 'walk into the shop', asked: true };
  assert.match(faults(planOf(), own), /own idea is not on the table/);
  const p = planOf();
  p.ideas[1].own = true;
  assert.match(faults(p, own), /it wins/);
});

test('only a live-3D site is planned, and a dry build calls nothing',
  async (t) => {
    const { ctx } = scratch(t);
    assert.equal(needsInteraction(ctx.order), true);
    assert.equal(needsInteraction({ motion: { motion: 'film' } }), false);
    const none = await openingFor(ctx, { live: false }, ['page-layout']);
    assert.deepEqual([none.actions, none.note], [['page-layout'], '']);
  });

test('the build gets the plan, the live-scene guides and the check',
  async (t) => {
    const { ctx } = scratch(t);
    let tried;
    const got = await openingFor(ctx, { ...deps(), interact: async (f, p) =>
      (tried = p.picked, ['interaction: a press that does nothing']) },
    ['page-layout']);
    assert.deepEqual(got.actions, ['page-layout', 'live-3d-scene',
      'opening-interaction']);
    assert.match(got.note, /directed interaction plan/);
    assert.deepEqual(await got.check('index.html', '.'),
      ['interaction: a press that does nothing']);
    assert.equal(tried, 'i1');
    const cost = withPlanCost(got, { cost: 1, records: [{ costUsd: 1 }] });
    assert.ok(cost.cost > 1 && cost.records[0].costUsd > 1);
  });

test('planted: a refused plan stops the build', async (t) => {
  const got = await openingFor(scratch(t).ctx,
    deps({}, true), ['page-layout']);
  assert.equal(got.refusal.ok, false);
});

test('planted: the picked card and the intake reach the planner',
  async (t) => {
    const { ctx, dir } = scratch(t);
    const intake = path.join(dir, 'intake.json');
    fs.writeFileSync(intake, JSON.stringify({ business: 'Ghaf eyewear' }));
    ctx.order.intake = { file: intake };
    const d = deps();
    const tasks = [];
    const ask = d.ask;
    d.ask = (c) => (tasks.push(c.task), ask(c));
    await interactionStep(ctx, d);
    assert.ok(tasks.length >= 2);
    for (const task of tasks.slice(0, 2)) {
      assert.match(task, /Frames made for your face/);
      assert.match(task, /Ghaf eyewear/);
    }
  });

test('planted: an answer that is not JSON is asked for again',
  async (t) => {
    let n = 0;
    const d = deps();
    const ask = d.ask;
    d.ask = async (c) => (c.task.startsWith('Plan the live 3D') && !n++
      ? { text: 'I would do this.', costUsd: 0 } : ask(c));
    const got = await interactionStep(scratch(t).ctx, d);
    assert.equal(got.ok, true, got.message);
    assert.ok(got.record.calls.some((r) => r.step.endsWith('plan-repair')));
  });

test('an answer its reader did not take is not kept: the next run asks '
  + 'again', async (t) => {
  const { ctx } = scratch(t);
  const bad = deps(list, { intent: () => ({ nothing: true }) });
  assert.equal((await interactionStep(ctx, bad)).ok, false);
  assert.deepEqual(bad.calls.map((c) => c.name), ['intent', 'intent']);
  const good = deps(list);
  const got = await interactionStep(ctx, good);
  assert.equal(got.ok, true, got.message);
  assert.equal(good.calls[0].name, 'intent');
});

test('a ruler or side who gave nothing readable is asked again, never '
  + 'replayed', async (t) => {
  const { ctx } = scratch(t);
  const mute = deps(list, { review: () => ({ score: 70, adjustments: [{
    what: 'x', where: 'y', rule: 'z' }] }), adjust: (calls) => ({
    ...planOf(), note: `take ${calls.length}` }), rule: () => ({}) });
  assert.equal((await interactionStep(ctx, mute)).ok, false);
  const dir = path.join(path.dirname(ctx.file), 'docs', 'interaction-calls');
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.startsWith('talk-')),
    []);
});
