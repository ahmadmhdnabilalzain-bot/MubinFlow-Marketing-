// Runs the real interaction step for the interaction-score channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
<<<<<<< HEAD
import { lifting } from '../lib/had-testkit.mjs';
import { entries } from '../lib/interaction-index.mjs';
import { deps, planOf, scratch } from '../lib/interaction-testkit.mjs';
||||||| merged common ancestors
import { entries } from '../lib/interaction-index.mjs';
import { deps, scratch } from '../lib/interaction-testkit.mjs';
=======
import { deps, scratch } from '../lib/interaction-testkit.mjs';
>>>>>>> origin/claude/w-fourth-join
import { interactionStep } from '../lib/website-interaction.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends } from './version-kit.mjs';
import { makes, SAME, seesNew, step, walking } from './plant.mjs';
import { forget } from './shelf.mjs';

<<<<<<< HEAD
/** Under the walk: the maker's plan carries the change only where it was
 * told the ruling, and the reviewer passes only the plan that carries it. */
const walked = (ask) => async (c) => {
  if (!walking()) return ask(c);
  const say = (body) => ({ text: JSON.stringify(body), costUsd: 0.01 });
  if (/^(Apply every adjustment|Plan the live 3D)/.test(c.task)) {
    const plan = planOf();
    return say({ ...plan, reason: `${plan.reason}${makes(c.task)}` });
  }
  if (c.task.startsWith('You did not write') && seesNew(c.task)) {
    return say({ score: 95, adjustments: [] });
  }
  return ask(c);
};

async function run(review, rule, { ctx, dir } = scratch(ends())) {
  const d = deps(entries(), { review, ...(rule ? { rule } : {}) });
  const stub = walked(d.ask);
  d.ask = counted(async (q) => {
    const two = lifting(q.task);
    return two ? { text: two, costUsd: 0 } : stub(q);
  });
||||||| merged common ancestors
async function run(review, rule) {
  const t = ends();
  const { ctx, dir } = scratch(t);
  const d = deps(entries(), { review, ...(rule ? { rule } : {}) });
  d.ask = counted(d.ask);
=======
async function run(review, rule) {
  const t = ends();
  const { ctx, dir } = scratch(t);
  const d = deps({ review, ...(rule ? { rule } : {}) });
  d.ask = counted(d.ask);
>>>>>>> origin/claude/w-fourth-join
  const got = await interactionStep(ctx, d);
  const doc = JSON.parse(fs.readFileSync(
    `${dir}/docs/interaction-plan.json`, 'utf8'));
  return { got, dir, talk: doc.record.talks?.[0], talks: doc.record.talks };
}
const low = () => ({ score: 70, adjustments: [{ what: 'x', where: 'y',
  rule: 'z' }] });

export default async function probe() {
  const lost = await run(low, () => ({ words: 'no verdict' }));
  // that run stays held: its row is not the planted step's
  forget(lost.dir);
  assert.equal(lost.got.ok, false);
  const good = await run(() => ({ score: 95, adjustments: [],
    words: 'It holds up.' }));
  assert.equal(good.got.ok, true, good.got.message);
  const kept = scratch(ends());
  const never = await step(() => run(low, undefined, kept),
    (n) => (n.got.ok ? '' : n.got.message), SAME);
  if (!walking()) assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talk,
    third: never.talk };
}
