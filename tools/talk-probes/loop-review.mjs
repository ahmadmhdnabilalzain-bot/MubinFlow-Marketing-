// Runs the real loop (generate) for the loop-review channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from '../lib/gen-loop.mjs';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { config, fakeModel, fakeRender, job }
  from '../lib/gen-loop-testkit.mjs';
import { makes, SAME, seesNew, step } from './plant.mjs';

const run = (over, folder) => generate(job(), { config: config(false),
  folder: folder && { dir: folder }, 
  model: counted(fakeModel({ adjust, ...over })),
  render: counted(fakeRender()) });
// an honest pair: the maker changes its draft only by what carries the
// ruling, and the reviewer also takes a draft that holds that change
const verdict = (settled) => (c) => {
  const ok = settled || seesNew(c.task);
  return JSON.stringify({ settled: ok,
    words: ok ? 'Taken: I accept it.' : 'Line 1 is still long.' });
};
const adjust = (c) => JSON.stringify({ outcomes: [{ index: 0,
  status: 'applied' }], text: `draft v2${makes(c.task)}` });

export default async function probe() {
  const lost = () => { throw new Error('the reviewer run failed'); };
  // a reviewer whose call breaks has not answered: held, not delivered
  await assert.rejects(run({ confirm: lost }), /gave no confirmation/);
  const good = await run({ confirm: verdict(true) });
  const open = { ...good.record, talks: good.record.talks.map((t) =>
    ({ ...t, state: 'answered' })) };
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'loop-talk-'));
  const never = await step(() => run({ confirm: verdict(false) }, kept),
    undefined, SAME);
  return { block: recordProblems(open, good.content),
    confirmed: good.record.talks[0], third: never.record.talks[0] };
}
