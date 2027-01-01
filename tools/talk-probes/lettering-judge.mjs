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
import { SAME, step, makes, seesNew, walking }
  from './plant.mjs';
import { died, onDisk } from './shelf.mjs';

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
      // under the walk: the judge takes only the cut the ruling asks for
      judge: counted(walking() && judge === no ? another() : judge),
      up: upSeats(counted(async (who, c) => upWords(c.task))),
      // the other cut only where the maker was told the ruling
      ask: counted(async (q) => JSON.stringify({ choice: walking()
        && makes(q) ? pick.id.replace(/\d+$/, '6') : pick.id,
      why: 'the cut leans like a leaf' })) });
  } catch (e) { got = { ok: false, faults: [e.message] }; }
  return { got, talks, dir };
}
const no = async () => ({ ok: false, reasons: ['weak'] });

/** A judge who takes only a drawing other than the one first refused: the
 * drawing it is handed, never words about it. */
function another() {
  let first;
  return async (seen) => {
    first ??= seen.svg;
    return seen.svg === first ? no() : { ok: true, reasons: ['moved'] };
  };
}

export default async function probe() {
  let n = 0;
  const lost = await run(async () => {
    n += 1;
    if (n > 1) throw new Error('the judge run failed');
    return no();
  });
  assert.equal(lost.got.ok, false);
  died(lost.dir);
  const good = await run(async () => ({ ok: true, reasons: ['clear'] }));
  assert.equal(good.got.ok, true, good.got.faults?.join());
  const kept = onDisk([]);
  const folder = orderDir();
  const never = await step(() => run(no, kept, folder),
    (n) => (n.got.ok ? '' : n.got.faults?.join('; ') || n.got.message), SAME);
  // under the walk the new cut may pass
  if (!walking()) assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
