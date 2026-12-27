// Runs the real tools-road hand-over: a reader that never answers holds
// the delivery, one that is content confirms, one that never is goes up.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runHandOvers } from '../lib/hand-over.mjs';
import { orderTalkProblems } from '../lib/talk-gate.mjs';
import { directorSignOff } from '../lib/visual-flow-records.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { SAME, step } from './plant.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-probe-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  return file;
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** `usable()`: what the reader says each time it reads. */
const seats = (usable) => async (q) => {
  if (q.task.includes('Rule on it')) return { text: ruled('Use it as it is.') };
  if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
  if (q.task.includes('Answer the open')) return { text: 'For phones.' };
  return { text: JSON.stringify({ 'website-copy': { usable: usable(),
    words: usable() ? 'Received and usable.' : 'Which screen?' } }) };
};

async function run(usable) {
  const file = order();
  await runHandOvers(file, {}, { ask: counted(seats(usable)) });
  return read(file).talks[0];
}

export default async function probe() {
  const file = order();
  await assert.rejects(runHandOvers(file, {}, { ask: async () => {
    throw new Error('the reader run failed');
  } }), /reader run failed/);
  const block = orderTalkProblems(read(file));
  const confirmed = await run(() => true);
  // the never-content reader again, on a file the next run takes up
  const never = order();
  const stubborn = counted(seats(() => false));
  const over = async () => {
    await runHandOvers(never, {}, { ask: stubborn });
    return read(never);
  };
  const last = await step(over,
    (o) => orderTalkProblems(o).join('; '), SAME);
  return { block, confirmed, third: last.talks[0] };
}
