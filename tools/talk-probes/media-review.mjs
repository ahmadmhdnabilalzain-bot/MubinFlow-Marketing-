// Runs the media-review talk as the command does: the director returns
// or passes a maker's work, and the step gate reads the review file.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { judgementProblems, reviewFile } from '../media-review.mjs';
import { mediaTalk, returnedBy } from '../lib/media-talk.mjs';
import { findingsOf } from '../lib/may-lift.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';
import { ends, makerWords, temp } from './version-kit.mjs';
import { step } from './plant.mjs';

async function run(verdicts, t = ends(), dir = temp(t, 'media-'),
  take = 'a take') {
  const order = path.join(dir, 'order.json');
  if (!fs.existsSync(order)) fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const a = { role: 'creative-director', maker: 'film-editor', job: 'J1',
    order,
    step: 'pictures', media: [path.join(dir, 'a.png')],
    out: path.join(dir, 'review.md') };
  fs.writeFileSync(a.media[0], take);
  let got;
  for (const v of verdicts) {
    // a real refusal lists what it refuses; one that lists none is unsaid
    const found = v === 'returned' ? `\nFindings: {"findings": [`
      + `{"finding": "the light is flat", "kind": "light"}]}` : '';
    const text = `Read.${found}\nVerdict: ${v}`;
    const { talk, line } = await mediaTalk({ a, text,
      returned: returnedBy(text), say: counted(async (who,
    c) => makerWords(c.task)) });
    const file = reviewFile({ text, inputTokens: 1, outputTokens: 1,
      thoughtTokens: 0 }, modelOfAgent('creative-director'), '0.0000') + line;
    got = { talk, gate: judgementProblems({ artifact: 'pictures',
      judgement: true, reviewFile: 'r' }, (p) => (p.endsWith('.record.json')
      ? JSON.stringify({ findings: findingsOf(text) }) : file)) };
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
  const never = await step(() => run(Array(times).fill('returned'), t, kept),
    (n) => n.gate.join('; '), () => {
      times = 1;
      // `fresh`: the maker's new take is handed in by the same command
      return process.env.TALK_PLANT === 'fresh'
        ? run(['returned'], t, kept, 'another take')
        : run(['returned'], t, kept);
    });
  assert.match(never.gate.join(), /ruling of talk .* stops/);
  // the talk as the last command left it
  const filed = JSON.parse(fs.readFileSync(path.join(kept,
    'J1-pictures.talks.json'), 'utf8'));
  return { block: open.gate, confirmed: good.talk, third: filed[0] };
}
