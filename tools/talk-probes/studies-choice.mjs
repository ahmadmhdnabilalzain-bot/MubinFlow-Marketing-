// Runs the real receipt the web build waits for; both seats are
// stand-ins, the talk file and the refusal are the flow's own.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openingReceipt } from '../lib/opening-receipt.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp } from './version-kit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, SAME, seesNew, step, walking }
  from './plant.mjs';
import { forget } from './shelf.mjs';

async function run(t, verdicts, dir = temp(t, 'opening-')) {
  let readings = 0;
  const ask = async ({ task }) => {
    let text = task.includes('did not agree')
      ? ruled('Build the first moment first.') : had('I have the ruling.');
    if (walking() && task.includes('Your record:')) {
      // the maker's rewrite of its record on the ruling: the work itself
      text = `the concept and moments${makes(task)}`;
    } else if (task.includes('Do what the manager ruled')) {
      text = JSON.stringify({ confirmed: true, words: 'Moved as ruled.' });
    } else if (task.includes('Confirm or not')) {
      // on the walk the builder takes only a record with the change
      text = !walking() || seesNew(task)
        ? '{"settled":true,"words":"I take it."}'
        : '{"settled":false,"words":"The change is not there."}';
    } else if (task.includes('You are about to build')) {
      const settled = seesNew(task) || verdicts(readings += 1);
      if (settled === null) throw new Error('the seat is away');
      text = JSON.stringify({ settled, words: settled ? 'I can build it'
        : 'which moment comes first?' });
    } else if (task.includes('cannot yet build')) {
      text = 'The first moment comes first.';
    }
    return { text, costUsd: 0 };
  };
  const got = await openingReceipt({ jobNumber: 'INT-p', order: {},
    file: path.join(dir, 'order.json') }, { ask: counted(ask), jobsRoot: dir },
<<<<<<< HEAD
  { actions: ['website-studies'], material: 'the concept and moments' });
  return { got, dir, talks: read(path.join(dir, 'docs',
||||||| merged common ancestors
  { actions: ['website-studies'], material: 'the concept and moments' });
  return { got, talks: read(path.join(dir, 'docs',
=======
  { actions: ['opening-interaction'], material: 'the concept and moments' });
  return { got, talks: read(path.join(dir, 'docs',
>>>>>>> origin/claude/w-fourth-join
    'website-build-talks.json')) };
}

export default async function probe() {
  const t = ends();
  const away = temp(t, 'opening-');
  const open = await run(t, () => null, away);
  assert.match(open.got.refusal.message, /not confirmed/);
  // this case ends held by design: its row is not the planted talk's
  fs.rmSync(away, { recursive: true });
  const good = await run(t, () => true);
  assert.equal(good.got.refusal, undefined);
  // the planted step's rows are its own folder's alone
  forget(open.dir);
  forget(good.dir);
  const kept = temp(t, 'opening-');
  const never = await step(() => run(t, () => false, kept),
    (n) => n.got.refusal?.message, SAME);
  // a plant that withholds the yes leaves the step held, with no note;
  // nothing else may; under the walk the new direction may pass
  if (never.got.refusal) {
    assert.ok(process.env.TALK_PLANT, never.got.refusal.message);
    assert.match(never.got.refusal.message, /not confirmed/);
    assert.equal(never.got.note, undefined);
  } else if (!walking()) {
    assert.match(never.got.note, /added to the direction/);
  }
  t.done();
  return { block: talkProblems(open.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
