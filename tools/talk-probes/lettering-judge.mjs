// Runs the real lettering pick for the lettering-judge channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import '../lib/logo-tsx.mjs';
import { options } from '../lib/lettering-draw.mjs';
import { upSeats } from '../lib/judge-talk.mjs';
import { letterName } from '../lib/lettering-pick.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { upWords } from './version-kit.mjs';
import { SAME, step } from './plant.mjs';
import { onDisk } from './shelf.mjs';

async function run(judge, talks = []) {
  const pick = options('inter', 'Zaytoon')[0];
  let got;
  try {
    got = await letterName({ name: 'Zaytoon', face: 'inter', talks,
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
  const never = await step(() => run(no, kept),
    (n) => (n.got.ok ? '' : n.got.faults?.join('; ') || n.got.message), SAME);
  assert.equal(never.got.ok, false);
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
