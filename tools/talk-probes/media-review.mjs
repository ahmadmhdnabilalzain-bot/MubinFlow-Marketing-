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
import { makes, seesNew, step } from './plant.mjs';
import { endsHeld } from './held-end.mjs';

/** What each folder's maker was told to make anew, until it is made. */
const owed = new Map();
async function run(verdicts, t = ends(), dir = temp(t, 'media-')) {
  const order = path.join(dir, 'order.json');
  if (!fs.existsSync(order)) fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const film = path.join(dir, 'a.png');
  if (!fs.existsSync(film)) fs.writeFileSync(film, 'the take');
  // the next take is made by the step's worker, between runs
  if (owed.has(dir)) fs.writeFileSync(film, `the take${owed.get(dir)}`);
  const a = { role: 'creative-director', maker: 'film-editor', job: 'J1',
    order,
    step: 'pictures', media: [film], out: path.join(dir, 'review.md') };
  // an honest maker makes the take anew only where its ask holds the
  // ruling, and the director passes only that take
  const maker = async (who, c) => {
    if (makes(c.task)) owed.set(dir, makes(c.task));
    return makerWords(c.task);
  };
  let got;
  for (const v of verdicts) {
    const text = `Read.\nVerdict: ${seesNew(fs.readFileSync(film))
      ? 'pass' : v}`;
    const { talk, line } = await mediaTalk({ a, text,
      returned: returnedBy(text), say: counted(maker) });
    const file = reviewFile({ text, inputTokens: 1, outputTokens: 1,
      thoughtTokens: 0 }, modelOfAgent('creative-director'), '0.0000') + line;
    got = { talk, gate: judgementProblems({ artifact: 'pictures',
      judgement: true, reviewFile: 'r' }, () => file) };
  }
  return got;
}

/** The ruled talk as it is filed in `dir`. */
const filed = (dir) => dir && JSON.parse(fs.readFileSync(path.join(dir,
  'J1-pictures.talks.json'), 'utf8'))[0];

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
  let again;
  const never = await step(() => run(Array(times).fill('returned'), t, kept),
    (n) => n.gate.join('; '), () => {
      times = 1;
      again = kept;
      return run([verdict], t, kept);
    });
  assert.match(never.gate.join(), /ruling of talk .* stops/);
  return { block: open.gate, confirmed: good.talk,
    third: filed(again) ?? never.talk };
}
