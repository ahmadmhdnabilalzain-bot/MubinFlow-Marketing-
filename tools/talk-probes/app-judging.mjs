// The finished screens' review (app-look's approved()), so that a planted
// ruling reaches the talk it holds. Run by app-look.mjs.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { approved } from '../lib/app-look/judging.mjs';
import { load, newOrder, save } from '../lib/app-look/order.mjs';
import { contextOf } from '../lib/app-look/seat.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { noes } from '../lib/talk-standin.mjs';
import { HOLDS } from '../lib/talk-seats.mjs';
import { FORM } from '../lib/talk-say.mjs';

/** The director faults the home screen at every reading. */
function answer(task) {
  if (/Finished screens/.test(task)) {
    return JSON.stringify({ faults: { home: ['the ring is clipped'] } });
  }
  if (task.includes(HOLDS)) return noes(task, 'I still see this.');
  if (task.includes('did not agree')) return ruled('Keep the ring.', false);
  if (task.includes(FORM.confirm)) {
    return '{"settled":true,"words":"It reads whole."}';
  }
  return had('I have it.');
}

export function judging() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-screens-'));
  const file = path.join(dir, 'order.json');
  newOrder(file);
  const order = load(file);
  order.records.push({ artifact: 'app-pick', role: 'owner', pick: 'a' });
  save(file, order);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'app-directions.json'),
    JSON.stringify({ directions: [{ id: 'a', name: 'A', idea: 'rings' }] }));
  const shot = path.join(dir, 'home.jpg');
  fs.writeFileSync(shot, 'picture');
  const rows = [{ screen: 'home', width: 390, theme: 'light', lang: 'en',
    name: 'home', file: shot }];
  const ask = counted(async ({ task, model }) => ({ text: answer(task),
    costUsd: 0, model }));
  const ctx = contextOf(file, { job: 'APP-1' }, { ask });
  return approved(ctx, rows, async () => rows);
}
