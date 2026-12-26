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
import { SAME, step } from './plant.mjs';

const run = (over, folder) => generate(job(), { config: config(false),
  folder: folder && { dir: folder }, model: counted(fakeModel(over)),
  render: counted(fakeRender()) });
const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'Taken: I accept it.' : 'Line 1 is still long.' });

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
