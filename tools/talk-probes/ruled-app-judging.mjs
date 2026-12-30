// A ruled fault on the finished screens (lib/app-look/judging.mjs): the
// real review, with the director faulting a screen until it is ruled.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lookDir, partFile } from '../lib/app-look/build.mjs';
import { approved } from '../lib/app-look/judging.mjs';
import { load, newOrder, save } from '../lib/app-look/order.mjs';
import { contextOf } from '../lib/app-look/seat.mjs';
import { toTalk } from '../lib/had-testkit.mjs';
import { HOLDS } from '../lib/talk-seats.mjs';
import { noes, standinSeat } from '../lib/talk-standin.mjs';
import { talksAt } from '../lib/talks.mjs';
import { counted } from './calls.mjs';
import { makes, SAME, seesNew, step, walkingRuled } from './plant.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judging-'));
  const file = path.join(dir, 'order.json');
  newOrder(file);
  const o = load(file);
  o.records.push({ artifact: 'app-pick', role: 'owner', pick: 'a' });
  save(file, o);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'app-directions.json'),
    JSON.stringify({ directions: [{ id: 'a', name: 'A', idea: 'rings' }] }));
  fs.writeFileSync(path.join(dir, 'states.jpg'), 'picture');
  return { dir, file };
}

export default async function probe() {
  const { dir, file } = order();
  let ruledOn = false;
  const rows = [{ screen: 'states', width: 390, theme: 'light', lang: 'en',
    name: 'states', file: path.join(dir, 'states.jpg') }];
  // under the walk, once ruled, only a screen carrying the change passes
  const clear = () => ruledOn
    && (!walkingRuled() || seesNew(fs.readFileSync(rows[0].file)));
  const answer = (task) => {
    if (/"settled":true\|false/.test(task)) {
      return JSON.stringify(clear() ? { settled: true, words: 'It is clear.' }
        : { settled: false, words: 'The ring is still clipped.' });
    }
    if (task.includes(HOLDS)) return noes(task, 'The ring is clipped.');
    if (/"stands"/.test(task)) ruledOn = true;
    if (/"stands"|"confirmed"/.test(task)) return toTalk(task, 'Understood.');
    if (/Finished screens/.test(task)) {
      const ids = /\{"faults": \{(.*?)\}/.exec(task)[1].match(/"[\w-]+"/g)
        .map((id) => JSON.parse(id));
      return JSON.stringify({ faults: Object.fromEntries(ids.map((id) => [id,
        id === 'states' && !clear() ? ['the ring is clipped'] : []])) });
    }
    return standinSeat('Understood.')('', task);
  };
  const ask = counted(async (q) => ({ text: answer(q.task), costUsd: 0,
    model: q.model }));
  // a new screen only where the ruling reached the maker
  const make = counted(async (_ctx, _part, _ids, list) => {
    const mark = makes(list);
    if (mark) {
      const next = path.join(dir, 'states-2.jpg');
      fs.writeFileSync(next, `picture${mark}`);
      rows[0] = { ...rows[0], file: next };
      // the screens' version is their stylesheets: a change is one there
      fs.mkdirSync(lookDir(file), { recursive: true });
      fs.writeFileSync(partFile(file, 'system'), `/* ${mark} */`);
    }
    return [...rows];
  });
  const run = () => approved(contextOf(file, { job: 'APP-1' }, { ask }),
    rows, make);
  await step(run, undefined, SAME).catch((e) => e);
  return { third: talksAt(path.join(dir, 'docs',
    'app-judging-talks.json')).talks[0] };
}
