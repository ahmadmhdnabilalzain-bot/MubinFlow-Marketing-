// Runs the real interaction step for the interaction-score channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { entries } from '../lib/interaction-index.mjs';
import { deps, scratch } from '../lib/interaction-testkit.mjs';
import { interactionStep } from '../lib/website-interaction.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends } from './version-kit.mjs';
import { step } from './plant.mjs';

async function run(review, rule) {
  const t = ends();
  const { ctx, dir } = scratch(t);
  const d = deps(entries(), { review, ...(rule ? { rule } : {}) });
  d.ask = counted(d.ask);
  const got = await interactionStep(ctx, d);
  const doc = JSON.parse(fs.readFileSync(
    `${dir}/docs/interaction-plan.json`, 'utf8'));
  t.done();
  return { got, talk: doc.record.talks?.[0], talks: doc.record.talks };
}
const low = () => ({ score: 70, adjustments: [{ what: 'x', where: 'y',
  rule: 'z' }] });

export default async function probe() {
  const lost = await run(low, () => ({ words: 'no verdict' }));
  assert.equal(lost.got.ok, false);
  const good = await run(() => ({ score: 95, adjustments: [] }));
  assert.equal(good.got.ok, true, good.got.message);
  const never = await step(() => run(low),
    (n) => (n.got.ok ? '' : n.got.message));
  assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talk,
    third: never.talk };
}
