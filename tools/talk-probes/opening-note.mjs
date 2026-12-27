// Runs the real opening talk: the writer says how it uses the director's
// opening, the director confirms or asks again.
import 'tsx';
import { counted } from './calls.mjs';
import { had, ruled, seatsSay } from '../lib/had-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openingTalk } from '../lib/opening-talk.mjs';
import { talkProblems, talksAt } from '../lib/talks.mjs';
import { SAME, step } from './plant.mjs';

const NOTE = '\n\n[DATA the opening]\n{"does":"a press opens a room"}';

async function run(settled,
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-open-'))) {
  const seat = async (c) => {
    let text = 'The room is the cover, lit from the left.';
    if (c.task.includes('The writer says')) {
      text = JSON.stringify({ settled, words: settled ? 'accepted'
        : seatsSay.walk ? 'the room feels heavy' : 'the room is missing' });
    }
    if (c.task.includes('Two of our agents')) text = ruled('Keep the room.');
    if (c.task.includes('Say whether you have')) {
      text = had('I keep the room.');
    }
    if (c.task.includes('Do what the manager ruled')) {
      text = JSON.stringify({ confirmed: true, words: 'Moved as ruled.' });
    }
    if (c.task.includes('Confirm or not')) {
      text = '{"settled":true,"words":"I take it."}';
    }
    return { text, costUsd: 0 };
  };
  const file = path.join(dir, 'order.json');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ scenario: 'new', records: [] }));
  }
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  await openingTalk({ file, order, jobNumber: 'J1' },
    { ask: counted(seat), jobsRoot: dir }, NOTE);
  return talksAt(path.join(dir, 'docs', 'opening-talks.json')).talks[0];
}

export default async function probe() {
  const confirmed = await run(true);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-open-'));
  const third = await step(() => run(false, kept), undefined, SAME);
  return { block: talkProblems([{ ...confirmed, state: 'open' }]), confirmed,
    third };
}
