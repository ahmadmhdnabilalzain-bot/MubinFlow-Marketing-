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
import { releaseHeld } from '../lib/talk-release.mjs';
import { SAME, step } from './plant.mjs';

const judged = (c) => c.task.includes('--- the made thing ---');
const review = (c) => JSON.stringify({ adjustments: judged(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
const verdict = (settled) => () => JSON.stringify({ settled,
  words: settled ? 'Mended.' : 'Still bent.' });

async function run(confirm, proceed, folder) {
  const made = generate(pictureJob(), { config: config(false),
    model: counted(fakeModel({ review, confirm,
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }], text: 'draft v2' }),
      rule: () => ruled('as ruled', proceed) })),
    folder: folder && { dir: folder },
    render: counted(async () => ({ content: 'made', model: 'm',
      files: [{ name: 'x.png', bytes: Buffer.from('x') }] })) });
  return { made: await made };
}

/** The returned walk: a person's release buys the next take, and its
 * maker is read at the seat. */
async function released(dir) {
  if (!['whole', 'two'].includes(process.env.TALK_PLANT)) return;
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'held.json'),
    'utf8'));
  for (const r of rows.filter((x) => x.kind === 'held')) {
    releaseHeld(dir, 'Make it again.', 'person', r.matter);
  }
  await run(verdict(false), true, dir).catch(() => {});
}

export default async function probe() {
  const lost = () => { throw new Error('the judge run failed'); };
  // a judge whose call breaks has not answered: held, nothing delivered
  await assert.rejects(run(lost, true), /gave no confirmation/);
  const good = await run(verdict(true), true);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-talk-'));
  const never = await step(() => run(verdict(false), true, kept), undefined,
    SAME).catch(async (e) => {
    await released(kept);
    throw e;
  });
  const { record } = good.made;
  const open = { ...record, talks: record.talks.map((t) =>
    ({ ...t, state: 'answered' })) };
  return { block: recordProblems(open, good.made.content),
    confirmed: record.talks[0], third: never.made.record.talks[0] };
}
