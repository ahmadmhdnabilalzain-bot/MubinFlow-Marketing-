// Runs the real lettering pick for the lettering-judge channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import '../lib/logo-tsx.mjs';
import { options } from '../lib/lettering-draw.mjs';
import { upSeats } from '../lib/judge-talk.mjs';
import { letterName } from '../lib/lettering-pick.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { upWords } from './version-kit.mjs';
import { SAME, makes, step, walking } from './plant.mjs';
import { onDisk } from './shelf.mjs';

// the drawings kept beside a list of talks, as the logo flow keeps them
const shelves = new WeakMap();
const drawings = (talks) => {
  if (!shelves.has(talks)) shelves.set(talks, new Map());
  const kept = shelves.get(talks);
  return { get: (k) => kept.get(k), put: (k, v) => kept.set(k, v) };
};

/** An order folder, where the flow files the held row. */
function orderDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'letter-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J1"}');
  return dir;
}

async function run(judge, talks = [], dir = orderDir()) {
  const pick = options('inter', 'Zaytoon')[0];
  let got;
  try {
    got = await letterName({ name: 'Zaytoon', face: 'inter', talks,
      job: 'J1', dir,
      made: drawings(talks),
      judge: counted(judge),
      up: upSeats(counted(async (who, c) => upWords(c.task))),
      // an honest designer draws another change only where told the ruling
      ask: counted(async (task) => JSON.stringify({
        choice: makes(task) ? options('inter', 'Zaytoon')[1].id : pick.id,
        why: 'the cut leans like a leaf' })) });
  } catch (e) { got = { ok: false, faults: [e.message] }; }
  return { got, talks };
}
const no = async () => ({ ok: false, reasons: ['weak'] });

export default async function probe() {
  let n = 0;
  const lost = await run(async () => {
    n += 1;
    if (n > 1) throw new Error('the judge run failed');
    return no();
  });
  assert.equal(lost.got.ok, false);
  const good = await run(async () => ({ ok: true, reasons: ['clear'] }));
  assert.equal(good.got.ok, true, good.got.faults?.join());
  const kept = onDisk([]);
  const folder = orderDir();
  // the judge passes only a drawing other than the one first handed over
  let first;
  const honest = async ({ svg }) => {
    first ??= svg;
    return svg === first ? no() : { ok: true, reasons: ['it is moved'] };
  };
  const judge = walking() ? honest : no;
  const never = await step(() => run(judge, kept, folder),
    (n) => (n.got.ok ? '' : n.got.faults?.join('; ') || n.got.message), SAME);
  // on the walk the new drawing is passed; nowhere else is any
  if (!walking()) assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
