// Runs the media-review talk as the command does: the director returns
// or passes a maker's work, and the step gate reads the review file.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { judgementProblems, reviewFile } from '../media-review.mjs';
import { mediaTalk, returnedBy } from '../lib/media-talk.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';
import { ends, makerWords, temp } from './version-kit.mjs';
import { step } from './plant.mjs';
import { endsHeld } from './held-end.mjs';

async function run(verdicts, t = ends(), dir = temp(t, 'media-')) {
  const order = path.join(dir, 'order.json');
  if (!fs.existsSync(order)) fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const a = { role: 'creative-director', maker: 'film-editor', job: 'J1',
    order,
    step: 'pictures', media: ['a.png'], out: path.join(dir, 'review.md') };
  let got;
  for (const v of verdicts) {
    const text = `Read.\nVerdict: ${v}`;
    const { talk, line } = await mediaTalk({ a, text,
      returned: returnedBy(text), say: counted(async (who,
    c) => makerWords(c.task)) });
    const file = reviewFile({ text, inputTokens: 1, outputTokens: 1,
      thoughtTokens: 0 }, modelOfAgent('creative-director'), '0.0000') + line;
    got = { talk, gate: judgementProblems({ artifact: 'pictures',
      judgement: true, reviewFile: 'r' }, () => file) };
  }
  return got;
}

export default async function probe() {
  const open = await run(['returned']);
  const good = await run(['returned', 'pass']);
  assert.deepEqual(good.gate, []);
  const t = ends();
  const kept = temp(t, 'media-');
  let times = 3;
  // "stands" lifts no finding of a review (may-lift.mjs): the talk stays
  // closed by both, the judgement held, until a new make passes
  let verdict = 'returned';
  endsHeld({ stop: { words: 'the manager cannot lift this', rows: [{
    matter: 'J1/pictures/media-review', talk: true,
    says: 'cannot lift this: .*needs: a new make' }], asks: [2, 1],
    open: 0 } },
  () => { verdict = 'pass'; });
  const never = await step(() => run(Array(times).fill('returned'), t, kept),
    (n) => n.gate.join('; '), () => {
      times = 1;
      return run([verdict], t, kept);
    });
  assert.match(never.gate.join(), /ruling of talk .* stops/);
  return { block: open.gate, confirmed: good.talk, third: never.talk };
}
