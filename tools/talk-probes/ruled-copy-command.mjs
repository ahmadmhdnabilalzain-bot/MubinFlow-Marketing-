// A ruled fault on a page, the talk held with the seats the command gives
// it (lib/copy-review-command.mjs). The command itself is shut by the
// owner's review hold, so its seats are taken and the review run on them.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { talkSeatsOf } from '../lib/copy-review-command.mjs';
import { reviewPages } from '../lib/copy-review.mjs';
import { copyReviewProblems } from '../lib/copy-review-talk.mjs';
import { had, ruled, tasteCase } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { step } from './plant.mjs';

const page = (english) => ({ name: 'Home', en: { english, heading: 'H' } });

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-command-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  const file = path.join(dir, 'order.json');
  const kept = path.join(dir, 'docs', 'website-copy-pages-review.json');
  let after = false;
  let version = 1;
  const ask = counted(async (q) => {
    const asked = /"stands"/.test(q.task);
    if (asked) after = true;
    const text = asked
      ? ruled('Say only what the facts hold.', false)
      : had('I have the ruling and act on it.');
    return { text, costUsd: 0, model: q.model };
  });
  const ctx = { ask, jobNumber: 'J-1', jobsRoot: path.join(dir, 'jobs') };
  fs.writeFileSync(file, '{"orderId":"o-1","records":[]}\n');
  const io = { home: { rows: file, job: ctx.jobNumber },
    save: (record) => fs.writeFileSync(kept,
    JSON.stringify(record)),
  ask: counted(async () => `## Home\nSCORE: 60/100\n1. ${tasteCase()
    ? 'The opening feels heavy.' : 'It claims no proof.'}`),
  rewrite: counted(async () => page(`version ${version += 1}`)),
  confirm: counted(async () => `## Home\n1: ${after ? 'mended'
    : tasteCase() ? 'not, the opening is still heavy'
      : 'not, the heading still claims it'}`),
  ...talkSeatsOf(ctx, { orderId: 'o-1', spend: null }) };
  const run = (saved = {}) => reviewPages([page('version 1')], saved, io);
  const never = await step(() => run(),
    () => copyReviewProblems(file).join('; '),
    () => run(JSON.parse(fs.readFileSync(kept, 'utf8'))));
  return { third: never.record.talks[0] };
}
