// A planted kind that goes on for ever: its row names no held talk, each
// later run goes on, and its talk is never confirmed. The walk must be red.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { onDisk } from './shelf.mjs';
import { step } from './plant.mjs';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'forever-'));
  fs.writeFileSync(path.join(dir, 'held.json'), JSON.stringify([{
    kind: 'held', order: 'J-1', matter: 'forever', seat: 'copywriter',
    to: 'account-manager', why: 'Held.', at: new Date().toISOString() }]));
  const talk = { id: 'forever', asker: 'a', to: 'b', state: 'answered',
    turns: [] };
  onDisk([talk]);
  const ask = counted(async (q) => (q.step === 'rule'
    ? '{"stands":false,"words":"x"}' : '{"confirmed":true,"words":"ok"}'));
  let runs = 0;
  await step(async () => {
    await ask({ step: 'rule' });
    await ask({ channel: 'open-talk', step: 'have',
      task: 'Say whether you have this ruling' });
    return (runs += 1);
  }, (n) => (n === 1 ? 'held' : ''), true);
  return { third: talk };
}
