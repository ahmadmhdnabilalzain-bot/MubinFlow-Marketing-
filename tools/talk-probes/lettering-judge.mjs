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
import { SAME, step } from './plant.mjs';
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
      ask: counted(async () => JSON.stringify({ choice: pick.id,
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
  const never = await step(() => run(no, kept, folder),
    (n) => (n.got.ok ? '' : n.got.faults?.join('; ') || n.got.message), SAME);
  assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
