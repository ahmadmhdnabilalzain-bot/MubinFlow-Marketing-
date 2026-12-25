// Runs the media-review talk as the command does: the director returns
// or passes a maker's work, and the step gate reads the review file.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { judgementProblems, reviewFile } from '../media-review.mjs';
import { mediaTalk, returnedBy } from '../lib/media-talk.mjs';
import { ends, makerWords, temp } from './version-kit.mjs';
import { step } from './plant.mjs';

async function run(verdicts) {
  const t = ends();
  const dir = temp(t, 'media-');
  const a = { role: 'creative-director', maker: 'compositor', job: 'J1',
    step: 'pictures', media: ['a.png'], out: path.join(dir, 'review.md') };
  let got;
  for (const v of verdicts) {
    const text = `Read.\nVerdict: ${v}`;
    const { talk, line } = await mediaTalk({ a, text,
      returned: returnedBy(text), say: counted(async (who,
    c) => makerWords(c.task)) });
    const file = reviewFile({ text, inputTokens: 1, outputTokens: 1,
      thoughtTokens: 0 }, 'claude-opus-5-6', '0.0000') + line;
    got = { talk, gate: judgementProblems({ artifact: 'pictures',
      judgement: true, reviewFile: 'r' }, () => file) };
  }
  t.done();
  return got;
}

export default async function probe() {
  const open = await run(['returned']);
  const good = await run(['returned', 'pass']);
  assert.deepEqual(good.gate, []);
  const never = await step(() => run(['returned', 'returned', 'returned']),
    (n) => n.gate.join('; '));
  assert.match(never.gate.join(), /ruling of talk .* stops/);
  return { block: open.gate, confirmed: good.talk, third: never.talk };
}
