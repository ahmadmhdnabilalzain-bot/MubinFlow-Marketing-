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
import { SAME, step, makes, seesNew, walkingRuled }
  from './plant.mjs';

/** Under the walk: the new draft carries the change only where its maker
 * was told the ruling, and the reviewer takes only a draft that has it. */
const walked = (model) => async (c) => {
  const got = await model(c);
  if (!walkingRuled()
    || !/Apply every adjustment/.test(`${c.system}${c.task}`)) {
    return got;
  }
  const said = JSON.parse(got.text);
  return { ...got, text: JSON.stringify({ ...said,
    text: `${said.text}${makes(c.system, c.task)}` }) };
};
const seen = (confirm) => (c) => (walkingRuled()
  ? verdict(seesNew(c))() : confirm(c));

const run = (over, folder) => generate(job(), { config: config(false),
  folder: folder && { dir: folder }, model: counted(walked(fakeModel({
    ...over, ...(over.confirm && { confirm: seen(over.confirm) }) }))),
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
