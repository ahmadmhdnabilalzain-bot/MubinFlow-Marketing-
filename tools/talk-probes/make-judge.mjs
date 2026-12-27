// Runs the real loop (generate) for the make-judge channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from '../lib/gen-loop.mjs';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { config, fakeModel } from '../lib/gen-loop-testkit.mjs';
import { pictureJob } from '../lib/judge-probe-job.mjs';
import { ruled } from '../lib/had-testkit.mjs';
import { DONE, makes, SAME, seesNew, step, walking }
  from './plant.mjs';
import { releaseHeld } from '../lib/talk-release.mjs';

const judged = (c) => c.task.includes('--- the made thing ---');
// a judge is handed a take as bytes or as a file
const changed = (c) => seesNew(c.task, (c.files ?? []).map((f) => f.bytes
  ?? fs.readFileSync(f.path ?? f.file ?? f)));
// under the walk the judge finds nothing on a take it sees the change on
const review = (c) => JSON.stringify({ adjustments: judged(c)
  && !(walking() && changed(c))
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'Mended.' : 'Still bent.' });

async function run(confirm, proceed, folder) {
  const made = generate(pictureJob(), { config: config(false),
    model: counted(fakeModel({ review, confirm,
      adjust: (c) => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }],
      text: `draft v2${makes(c.task)}` }),
      rule: () => ruled('as ruled', proceed) })),
    folder: folder && { dir: folder },
    render: counted(async (asked) => {
      // the renderer draws the plan: a changed plan gives a changed take
      const mark = seesNew(asked?.plan) ? ` ${DONE}` : '';
      return { content: `made${mark}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from(`x${mark}`) }] };
    }) });
  return { made: await made };
}

export default async function probe() {
  const lost = () => { throw new Error('the judge run failed'); };
  // a judge whose call breaks has not answered: held, nothing delivered
  await assert.rejects(run(lost, true), /gave no confirmation/);
  const good = await run(verdict(true), true);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-talk-'));
  // both paid takes are spent when the manager rules, so under the walk a
  // release buys the one that can carry the change, as a person would
  const taken = (c) => verdict(changed(c))();
  let last;
  const again = async () => {
    releaseHeld(kept, 'Make it again.', 'person', `${pictureJob().id}/made`);
    last = await run(taken, true, kept);
    return last;
  };
  const never = await step(() => run(walking() ? taken : verdict(false),
    true, kept), undefined, walking() ? again : SAME)
    // the first run's refusal; the walk goes on with the released one
    .catch((e) => { if (last) return last; throw e; });
  const { record } = good.made;
  const open = { ...record, talks: record.talks.map((t) =>
    ({ ...t, state: 'answered' })) };
  return { block: recordProblems(open, good.made.content),
    confirmed: record.talks[0], third: never.made.record.talks[0] };
}
