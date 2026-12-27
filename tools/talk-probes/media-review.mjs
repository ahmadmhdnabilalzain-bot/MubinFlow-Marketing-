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
import { endsHeld } from './held-end.mjs';

const FOUND = 'Findings: {"findings": [{"finding": "the light is '
  + 'flat", "kind": "light"}]}\n';

async function run(verdicts, t = ends(), dir = temp(t, 'media-'),
  take = 'a take') {
  const order = path.join(dir, 'order.json');
  if (!fs.existsSync(order)) fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const a = { role: 'creative-director', maker: 'film-editor', job: 'J1',
    order,
    step: 'pictures', piece: 'item-1', media: [path.join(dir, 'a.png')],
    out: path.join(dir, 'review.md') };
  fs.writeFileSync(a.media[0], take);
  let got;
  for (const v of verdicts) {
    // the same bytes pass after a return only by a declared withdrawal; an
    // honest return lists what it refuses
    const back = v === 'pass'
      ? 'Withdrawn: yes\nBecause: it reads at full size.\n' : FOUND;
    const flat = v === 'returned' ? 'The light is flat.\n' : '';
    const text = `Read.\n${flat}${back}Verdict: ${v}`;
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
  const late = /^(late|quiet)/.test(process.env.TALK_PLANT ?? '');
  const t = ends();
  const kept = temp(t, 'media-');
  let times = 3;
  // where the yes is there at once, "stands" on a review that stopped lifts
  // nothing; released or clocked later, the two seats lift its taste finding
  // and the work goes on
  let verdict = 'returned';
  const held = { words: 'the manager cannot lift this', rows: [{
    matter: 'J1/pictures/media-review:item-1@9dcdf8802bad', talk: true,
    says: 'cannot lift this: .*needs: a new make' }], asks: [2, 1],
  open: 0 };
  endsHeld({ stop: held }, () => { verdict = 'pass'; });
  // once the review passes, the command asks nothing more about an unchanged
  // take (media-judged.mjs sameAsLast); mediaTalk alone would judge it anew
  let passed;
  const same = async (verdicts, ...take) => {
    if (passed) return passed;
    const got = await run(verdicts, t, kept, ...take);
    if (!got.gate.length) passed = got;
    return got;
  };
  const never = await step(() => run(Array(times).fill('returned'), t, kept),
    (n) => n.gate.join('; '), () => {
      times = 1;
      // `fresh`: the maker's new take is handed in by the same command
      if (process.env.TALK_PLANT === 'fresh') {
        return same(['returned'], 'another take');
      }
      return same([verdict]);
    });
  if (!late) assert.match(never.gate.join(), /ruling of talk .* stops/);
  // the talk as the last command left it
  const filed = JSON.parse(fs.readFileSync(path.join(kept,
    'J1-pictures.talks.json'), 'utf8'));
  return { block: open.gate, confirmed: good.talk, third: filed[0] };
}
