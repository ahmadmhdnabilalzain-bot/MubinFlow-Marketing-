// Runs the real loop (generate) for the loop-review channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { generate } from '../lib/gen-loop.mjs';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { config, fakeModel, fakeRender, job }
  from '../lib/gen-loop-testkit.mjs';

const run = (over) => generate(job(), { config: config(false),
  model: counted(fakeModel(over)), render: fakeRender() });
const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'Taken: I accept it.' : 'Line 1 is still long.' });

export default async function probe() {
  const lost = () => { throw new Error('the reviewer run failed'); };
  // a reviewer whose call breaks has not answered: held, not delivered
  await assert.rejects(run({ confirm: lost }), /gave no confirmation/);
  const good = await run({ confirm: verdict(true) });
  const open = { ...good.record, talks: good.record.talks.map((t) =>
    ({ ...t, state: 'answered' })) };
  const never = await run({ confirm: verdict(false) });
  return { block: recordProblems(open, good.content),
    confirmed: good.record.talks[0], third: never.record.talks[0] };
}
