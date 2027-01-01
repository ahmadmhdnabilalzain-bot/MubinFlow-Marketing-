// A plan made again on a ruling stays made: a run that dies before the
// reviewer reads it reads it next time, and asks the director for no
// other. A silent reviewer costs no try (interaction-ruling).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { deps, planOf, scratch } from './lib/interaction-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';

// three reviews under 90 bring the ruling; the fourth reads its work
const RULED_READ = 4;

/** `plan(n)`: the reviewer's n-th reading of the ruled plans. */
async function road(t, plan, runs) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const { ctx, dir } = scratch(t);
  const doc = path.join(dir, PLAN_DOC);
  const seen = { adjusted: 0, reviews: 0, read: [] };
  let dead;
  const d = deps({
    adjust: () => ({ ...planOf(), note: `take ${seen.adjusted += 1}` }),
  });
  const { ask } = d;
  d.ask = async (c) => {
    if (!c.task.startsWith('You did not write')) return ask(c);
    seen.reviews += 1;
    const note = /"note":"take (\d+)"/.exec(c.task)?.[1];
    let got = 'no';
    if (seen.reviews >= RULED_READ) got = plan(seen.read.push(note));
    if (got === 'killed') {
      dead = [fs.readFileSync(doc), fs.readFileSync(ctx.file)];
      throw new Error('the run was killed');
    }
    if (got === 'mute') throw noAnswer('no answer');
    return { costUsd: 0, text: JSON.stringify({
      score: got === 'yes' ? 92 : 70, words: `Verdict ${seen.reviews}.`,
      adjustments: got === 'yes' ? []
        : [{ what: 'x', where: 'y', rule: 'z' }] }) };
  };
  let last;
  for (let n = 0; n < runs; n += 1) {
    last = await interactionStep(ctx, d).catch((e) => ({ ok: false,
      message: e.message }));
    if (dead) {
      fs.writeFileSync(doc, dead[0]);
      fs.writeFileSync(ctx.file, dead[1]);
      dead = undefined;
    }
    t.mock.timers.tick(5 * 3600_000);
  }
  return { seen, last, record: JSON.parse(fs.readFileSync(doc)) };
}

test('killed before the read: the ruled plan is read, not made again',
  async (t) => {
    const got = await road(t, (n) => (n === 1 ? 'killed' : 'yes'), 3);
    assert.deepEqual(got.seen.read, ['3', '3'], got.last.message);
    assert.equal(got.seen.adjusted, 3, 'no other plan is made');
    assert.equal(got.last.ok, true, got.last.message);
  });

test('silent, then no, then yes: the next plan comes from the newest',
  async (t) => {
    const got = await road(t, (n) => ['mute', 'no'][n - 1] ?? 'yes', 5);
    assert.deepEqual(got.seen.read, ['3', '3', '4'], got.last.message);
    assert.equal(got.seen.adjusted, 4, 'the silence cost no try');
    assert.equal(got.last.ok, true, got.last.message);
  });
