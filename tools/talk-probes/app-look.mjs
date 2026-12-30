// Runs the real direction judging (app-look): the director faults one
// direction, its maker makes it again, the director reads it again.
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judged } from '../lib/app-look/directions.mjs';
import { newOrder, recordProblems } from '../lib/app-look/order.mjs';
import { contextOf } from '../lib/app-look/seat.mjs';
import { standinPage } from '../lib/app-look/standin.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { FORM } from '../lib/talk-say.mjs';
import { HOLDS } from '../lib/talk-seats.mjs';
import { noes } from '../lib/talk-standin.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';
import { judging } from './app-judging.mjs';
import { doneProblems } from '../lib/step-loop.mjs';

const briefs = ['a', 'b', 'c'].map((id) => ({ id, name: `D ${id}`,
  idea: `Idea ${id}.` }));
const work = () => Object.fromEntries(briefs.map((d) => [d.id, {
  html: standinPage(d.name, '#0f6e62'), faults: [],
  shots: { light: Buffer.from(d.id), dark: Buffer.from(`${d.id}2`) } }]));

/** `stays(n)`: whether the director still faults "a" at reading n. */
async function run(stays,
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-look-'))) {
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'app-read.json'),
    '{"screens":[]}');
  const file = path.join(dir, 'order.json');
  if (!fs.existsSync(file)) newOrder(file);
  let readings = 0;
  let pages = 0;
  const ask = async ({ task, model }) => {
    let text = had('I have it.');
    if (task.includes('Three directions for the look')) {
      readings += 1;
      text = JSON.stringify({ shows: { a: 'A ring.' }, faults: {
        a: stays(readings) ? ['the title is cut'] : [], b: [], c: [] } });
    } else if (task.includes('Your direction:')) {
      pages += 1;
      text = standinPage(`D a, take ${pages}`, '#8a5a00');
    } else if (task.includes(HOLDS)) {
      text = noes(task, 'I still see this on the screen.');
    } else if (task.includes('did not agree')) text = ruled('Keep the page.');
    else if (task.includes(FORM.confirm)) {
      text = '{"settled":true,"words":"The title reads whole."}';
    }
    return { text, costUsd: 0, model };
  };
  const ctx = contextOf(file, JSON.parse(fs.readFileSync(file)),
    { ask: counted(ask) });
  return judged(ctx, briefs, work());
}

export default async function probe() {
  const good = await run((n) => n === 1);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-look-'));
  const never = await step(() => run(() => true, kept), (n) => doneProblems({
    done: true,
    orderFileVersion: 1, points: [], talks: n.talks }).join('; '), SAME);
  const open = good.talks.map((t) => ({ ...t, state: 'answered' }));
  const rec = { artifact: 'app-read', role: 'graphic-designer',
    orderFileVersion: 1, done: true, points: [], talks: open };
  // then the finished screens' road, after the case above has been read
  await judging().catch(() => {});
  return { block: recordProblems({ signed: [], orderVersion: 1 }, rec),
    confirmed: good.talks[0], third: never.talks[0] };
}
