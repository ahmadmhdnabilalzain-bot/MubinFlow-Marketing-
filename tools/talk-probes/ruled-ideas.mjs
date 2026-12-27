// A ruled choice of idea (lib/social-ideas-first.mjs).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ideaChooser } from '../lib/social-ideas-first.mjs';
import { fileTalks } from '../lib/talk-seat.mjs';
import { resumer } from '../lib/social-order-sorted.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, SAME, seesNew, step, walking } from './plant.mjs';

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-ideas-'));
  const kept = () => fileTalks(path.join(dir, 'talks.json'));
  let sets = 0;
  const ask = counted(async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    if (/"stands"/.test(t)) return { text: ruled('Offer warmer ideas.') };
    // the opener takes new ideas only where they carry the change
    if (walking() && /Confirm or not/.test(t)) {
      return { text: JSON.stringify(seesNew(task)
        ? { settled: true, words: 'The new work does it.' }
        : { settled: false, words: 'It is as it was.' }) };
    }
    if (task.includes('<ideas>')) {
      return { text: seesNew(task) ? '{"pick":1,"why":"this one is true"}'
        : '{"pick":0,"why":"none is true"}' };
    }
    sets += 1;
    return { text: JSON.stringify(ideas(`set ${sets}${makes(t)}`)) };
  });
  // the choice is kept as the order's own run keeps it (chooseIdea)
  const input = { brief: { positioning: P }, piece: 'p1' };
  const resume = resumer(dir, () => 'INT-ideas');
  const choose = () => resume('c', 'o1', 'idea-p1', input, async () => ({
    line: await ideaChooser(ask)({ ...input, door: (_s, _r, fn) => fn(),
      ...kept() }) }));
  await step(choose, undefined, SAME).catch((e) => e);
  return { third: kept().talks[0] };
}
