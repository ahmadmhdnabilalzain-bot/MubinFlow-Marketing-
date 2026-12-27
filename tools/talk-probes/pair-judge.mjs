// Runs the real pair judge and its talk for the pair-judge channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { marketingFloorCompare } from
  '../../packages/contract/src/marketing-floor-verdict.ts';
import { logoPairJudge } from '../lib/logo-pair.mjs';
import { pairTalk, stopIfRuled } from '../lib/pair-talk.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { ends, read, temp, makerWords } from './version-kit.mjs';
import { makes, reading, seesNew, step } from './plant.mjs';

const still = [{ name: 'a.png', bytes: new Uint8Array([1]) }];
const side = (n) => ({ type: n, colour: n, layout: n, imagery: n,
  originality: n, reason: 'seen' });

/** What each row's maker was told to make anew, until it is made. */
const owed = new Map();

async function run(ours, t = ends(),
  file = path.join(temp(t, 'pair-'), 'row.json'), from = 0, keep = {}) {
  // the last judging command once more on the same file
  keep.again = () => run([ours.at(-1)], t, file, from + ours.length - 1);
  if (!fs.existsSync(file)) fs.writeFileSync(file, '{}');
  for (const [k, n] of ours.entries()) {
    const i = from + k;
    // the next logo is made by the step's worker, between judgings; an
    // honest maker makes it anew only where its ask held the ruling
    const made = owed.has(file) ? [{ name: 'a.png',
      bytes: Buffer.from(`anew${owed.get(file)}`) }] : still;
    const d = { shuffle: (x) => x, now: () => 'now',
      compare: marketingFloorCompare,
      judge: reading(counted(async (q) => ({ costUsd: 0, model: 'm',
        text: JSON.stringify({ A: side(seesNew(q) ? 9 : n), B: side(7),
          verdict: 'seen' }) }))) };
    const v = await logoPairJudge(d, { logo: 'l', row: 'row', round: i + 1,
      rival: { id: 'r' }, ours: made, theirs: still });
    // as each judging command does: the talk, then its own stop
    stopIfRuled(await pairTalk(file, v, { maker: 'logo-designer',
      job: 'INT-logo-beat',
      say: counted(async (who, c) => {
        if (makes(c.task)) owed.set(file, makes(c.task));
        return makerWords(c.task);
      }) }));
  }
  const { talks } = read(file);
  return talks;
}

/** A judging command ends here: its exit code says if it stopped. */
const ended = () => {
  const code = process.exitCode;
  process.exitCode = 0;
  return code ? 'the command exits 1' : '';
};

export default async function probe() {
  // every real caller names its job, where a held talk files its row
  process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  const open = await run([4]);
  ended();
  const good = await run([4, 9]);
  ended();
  assert.equal(good.length, 1);
  const kept = {};
  const never = await step(
    () => run([4, 4, 4, 4], undefined, undefined, 0, kept),
    ended, () => kept.again());
  assert.equal(never.length, 1);
  return { block: talkProblems(open), confirmed: good[0], third: never[0] };
}
