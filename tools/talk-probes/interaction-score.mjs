// Runs the real interaction step for the interaction-score channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lifting } from '../lib/had-testkit.mjs';
import { entries } from '../lib/interaction-index.mjs';
import { deps, scratch } from '../lib/interaction-testkit.mjs';
import { interactionStep } from '../lib/website-interaction.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends } from './version-kit.mjs';
import { SAME, step } from './plant.mjs';
import { forget } from './shelf.mjs';

async function run(review, rule, { ctx, dir } = scratch(ends())) {
  const d = deps(entries(), { review, ...(rule ? { rule } : {}) });
  const stub = d.ask;
  d.ask = counted((q, ...more) => {
    const two = lifting(q.task);
    return two ? { text: two, costUsd: 0 } : stub(q, ...more);
  });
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
  const good = await run(() => ({ score: 95, adjustments: [] }));
  assert.equal(good.got.ok, true, good.got.message);
  const kept = scratch(ends());
  const never = await step(() => run(low, undefined, kept),
    (n) => (n.got.ok ? '' : n.got.message), SAME);
  assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talk,
    third: never.talk };
}
