// Runs the real review (reviewPages) for the copy-review channel, its
// record saved where the website-copy step's gate reads it.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { reviewPages } from '../lib/copy-review.mjs';
import { copyReviewProblems } from '../lib/copy-review-talk.mjs';
import { had, ruled, seatsSay } from '../lib/had-testkit.mjs';
import { step } from './plant.mjs';
import { named } from './copy-pages-named.mjs';

const page = (english) => ({ name: 'Home', en: { english, heading: 'H' } });

/** One made-up order's review; `verdict` is the director's reading. */
function world(verdict) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-talk-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"orderId":"o-1","records":[]}\n');
  const kept = path.join(dir, 'docs', 'website-copy-pages-review.json');
  const saved = () => JSON.parse(fs.readFileSync(kept, 'utf8'));
  let version = 1;
  let after = false;
  // the command's own home for a held talk: its order's rows and job
  const io = { home: { rows: file, job: 'J-1' },
    save: (record) => fs.writeFileSync(kept,
    JSON.stringify(record)),
  ask: async () => `## Home\nSCORE: 60/100\n1. ${seatsSay.walk
    ? 'The opening is heavy.' : 'The heading claims no proof.'}`,
  rewrite: async () => page(`version ${version += 1}`),
  confirm: async () => `## Home\n1: ${verdict(after)}`,
  rule: async () => {
    after = true;
    return ruled('Say only what the facts hold.', false);
  },
  have: async () => had('I have the ruling and act on it.') };
  for (const k of ['ask', 'rewrite', 'confirm', 'rule', 'have']) {
    io[k] = counted(io[k]);
  }
  const run = (had = {}, pages = [page('version 1')]) =>
    reviewPages(pages, had, io);
  return { file, run, saved, io };
}

export default async function probe() {
  const good = world(() => 'mended');
  const lost = () => { throw new Error('the director run failed'); };
  const { confirm } = good.io;
  good.io.confirm = lost;
  await assert.rejects(good.run(), /director run failed/);
  const block = copyReviewProblems(good.file);
  good.io.confirm = confirm;
  good.io.ask = () => assert.fail('a waiting talk is not reviewed again');
  const done = await good.run(good.saved(), [page('version 2')]);
  assert.deepEqual(copyReviewProblems(good.file), []);
  const last = world((after) => (after ? 'mended'
    : seatsSay.walk ? 'not, the opening is still heavy'
      : 'not, the heading still claims it'));
  const never = await step(() => last.run(),
    () => copyReviewProblems(last.file).join('; '),
    () => last.run(last.saved()));
  // then the command's own road, after the case above has been read
  await named().done.catch(() => {});
  return { block, confirmed: done.record.talks[0],
    third: never.record.talks[0] };
}
