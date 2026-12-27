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
import { seatsSay } from '../lib/had-testkit.mjs';
import { endsHeld } from './held-end.mjs';

// Under the lift walk, and where MEDIA_FINDING=taste, the finding is one of
// taste, so the seats are asked. Elsewhere it is hard: no "stands" lifts it,
// and only a new make ends it.
const tasted = () => process.env.MEDIA_FINDING === 'taste';
const found = (finding, kind) => `Findings: {"findings": [{"finding": "${
  finding}", "kind": "${kind}"}]}\n`;
const said = () => (seatsSay.walk || tasted()
  ? [found('the light is flat', 'light'), 'The light is flat.\n']
  : [found('a hand with six fingers', 'defect'),
    'The hand has six fingers.\n']);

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
    const [listed, line0] = said();
    const back = v === 'pass'
      ? 'Withdrawn: yes\nBecause: it reads at full size.\n' : listed;
    const flat = v === 'returned' ? line0 : '';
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
  // "stands" lifts no hard finding (may-lift.mjs): the talk stays
  // closed by both, the judgement held, until a new make passes
  let verdict = 'returned';
  let take = 'a take';
  const held = { words: 'unlifted|ruling of talk .* stops|cannot lift this'
    + '|not acted on',
    rows: [{
    matter: 'J1/pictures/media-review:item-1@9dcdf8802bad', talk: true,
    says: 'lifts nothing here|was not lifted and is to be met' }], asks: [2, 1],
  open: 0 };
  // released and asked afresh, the second side is asked twice as well
  if (!tasted()) {
    endsHeld({ stop: held, late: { ...held, asks: [2, 2] }, quiet: held },
      () => { verdict = 'pass'; take = 'a new make'; });
  }
  // once a taste finding is lifted, the command asks nothing more about an
  // unchanged take (media-judged.mjs sameAsLast); mediaTalk alone would
  let passed;
  const again = async (...args) => {
    if (passed) return passed;
    const got = await run(...args);
    if (tasted() && !got.gate.length) passed = got;
    return got;
  };
  const never = await step(() => run(Array(times).fill('returned'), t, kept),
    (n) => n.gate.join('; '), () => {
      times = 1;
      // `fresh`: the maker's new take is handed in by the same command
      if (process.env.TALK_PLANT === 'fresh') {
        return again(['returned'], t, kept, 'another take');
      }
      return again([verdict], t, kept, take);
    });
  if (!late) assert.match(never.gate.join(), /ruling of talk .* stops/);
  // the talk as the last command left it
  const filed = JSON.parse(fs.readFileSync(path.join(kept,
    'J1-pictures.talks.json'), 'utf8'));
  return { block: open.gate, confirmed: good.talk, third: filed[0] };
}
